import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import { Job, JobDocument } from './schemas/job.schema';
import { ImportLog, ImportLogDocument } from './schemas/import-log.schema';
import { QueueService } from './queue.service';
import { Cron, CronExpression } from '@nestjs/schedule';

export interface ImportJobPayload {
	fileName: string; // feed URL
	item: any;
}

@Injectable()
export class ImportsService {
	private readonly logger = new Logger(ImportsService.name);
	private readonly feeds: string[];
	private readonly batchSize: number;

	constructor(
		private readonly config: ConfigService,
		@InjectModel(Job.name) private readonly jobModel: Model<JobDocument>,
		@InjectModel(ImportLog.name) private readonly importLogModel: Model<ImportLogDocument>,
		private readonly queueService: QueueService,
	) {
		this.feeds = (this.config.get<string>('IMPORT_FEEDS') || '')
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
		this.batchSize = Number(this.config.get<string>('IMPORT_BATCH_SIZE') || '100');
	}

	@Cron(CronExpression.EVERY_HOUR)
	async cronImportAll() {
		this.logger.log('Cron: enqueueing imports for all feeds');
		await this.triggerAllFeedsImport();
	}

	async listLogs(limit = 100) {
		return this.importLogModel
			.find()
			.sort({ timestamp: -1 })
			.limit(limit)
			.lean()
			.exec();
	}

	async triggerAllFeedsImport(): Promise<{ enqueued: number }> {
		let enqueued = 0;
		for (const feed of this.feeds) {
			const count = await this.enqueueFeed(feed);
			enqueued += count;
		}
		return { enqueued };
	}

	async enqueueFeed(feedUrl: string): Promise<number> {
		const xml = await this.fetchFeedXml(feedUrl);
		const items = await this.parseFeedItems(xml);
		const timestamp = new Date();

		let count = 0;
		for (let i = 0; i < items.length; i += this.batchSize) {
			const batch = items.slice(i, i + this.batchSize);
			await this.queueService.enqueueBatch(
				batch.map((item) => ({ fileName: feedUrl, item })),
			);
			count += batch.length;
		}

		// Create initial log entry with fetched count
		await this.importLogModel.create({
			fileName: feedUrl,
			timestamp,
			totalFetched: items.length,
			totalImported: 0,
			newJobs: 0,
			updatedJobs: 0,
			failedJobs: 0,
			failureReasons: [],
		});
		return count;
	}

	private async fetchFeedXml(url: string): Promise<string> {
		this.logger.log(`Fetching feed ${url}`);
		const res = await axios.get(url, { responseType: 'text', timeout: 30000 });
		return res.data as string;
	}

	private async parseFeedItems(xml: string): Promise<any[]> {
		const json = await parseStringPromise(xml, { explicitArray: false, trim: true });
		// Try common RSS structures
		const channel = json?.rss?.channel || json?.feed || json?.channel || json?.entry;
		if (!channel) return [];
		const items = channel.item || channel.items || channel.entry || [];
		return Array.isArray(items) ? items : [items];
	}

	async importItem(payload: ImportJobPayload): Promise<{ status: 'new' | 'updated'; id: string }> {
		const { fileName, item } = payload;
		// derive fields
		const externalId = (item.guid?._ || item.guid || item.id || item.link || item.url || '').toString();
		const title = (item.title?._ || item.title || '').toString();
		const description = (item['content:encoded'] || item.description || '').toString();
		const company = (item['dc:creator'] || item.author || item.company || '').toString();
		const location = (item.location || item['job:location'] || '').toString();
		const jobType = (item['job:job_type'] || item.category || '').toString();
		const url = (item.link || '').toString();

		if (!externalId || !title) {
			throw new Error('Missing required fields (externalId/title)');
		}

		const update = {
			title,
			description,
			externalId,
			sourceUrl: fileName,
			company,
			location,
			jobType,
			url,
		};

		const existing = await this.jobModel.findOne({ externalId }).exec();
		if (existing) {
			await this.jobModel.updateOne({ _id: existing._id }, update).exec();
			await this.incrementLog(fileName, { updatedJobs: 1, totalImported: 1 });
			return { status: 'updated', id: existing._id.toString() };
		} else {
			const created = await this.jobModel.create(update);
			await this.incrementLog(fileName, { newJobs: 1, totalImported: 1 });
			return { status: 'new', id: created._id.toString() };
		}
	}

	async recordFailure(fileName: string, reason: string) {
		await this.incrementLog(fileName, { failedJobs: 1 }, reason);
	}

	private async incrementLog(
		fileName: string,
		inc: Partial<Record<'totalImported' | 'newJobs' | 'updatedJobs' | 'failedJobs', number>>,
		reason?: string,
	) {
		const update: any = { $inc: inc };
		if (reason) update.$push = { failureReasons: reason };
		await this.importLogModel
			.updateOne({ fileName }, update, { upsert: true })
			.exec();
	}
}
