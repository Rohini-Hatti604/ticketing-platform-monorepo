import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker, QueueEvents, JobsOptions } from 'bullmq';
import IORedis from 'ioredis';
import { ImportsService, ImportJobPayload } from './imports.service';

const QUEUE_NAME = 'job-import-queue';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
	private readonly logger = new Logger(QueueService.name);
	private connection: IORedis;
	private queue: Queue<ImportJobPayload>;
	private worker: Worker<ImportJobPayload>;
	private events: QueueEvents;
	private readonly concurrency: number;

	constructor(
		private readonly config: ConfigService,
		private readonly importsService: ImportsService,
	) {
		this.concurrency = Number(this.config.get<string>('QUEUE_CONCURRENCY') || '5');
	}

	async onModuleInit() {
		const redisUrl = this.config.get<string>('REDIS_URL');
		this.connection = new IORedis(redisUrl || 'redis://localhost:6379');
		this.queue = new Queue<ImportJobPayload>(QUEUE_NAME, { connection: this.connection });
		this.events = new QueueEvents(QUEUE_NAME, { connection: this.connection });

		this.worker = new Worker<ImportJobPayload>(
			QUEUE_NAME,
			async (job) => {
				try {
					const result = await this.importsService.importItem(job.data);
					return result;
				} catch (err: any) {
					await this.importsService.recordFailure(job.data.fileName, err?.message || 'Unknown error');
					throw err;
				}
			},
			{ connection: this.connection, concurrency: this.concurrency },
		);

		this.worker.on('failed', (job, err) => {
			this.logger.error(`Job ${job?.id} failed: ${err?.message}`);
		});
		this.worker.on('completed', (job) => {
			this.logger.log(`Job ${job?.id} completed`);
		});

		this.logger.log(`Worker started with concurrency ${this.concurrency}`);
	}

	async enqueueBatch(payloads: ImportJobPayload[], options?: JobsOptions) {
		await this.queue.addBulk(
			payloads.map((data) => ({ name: 'import', data, opts: { removeOnComplete: 1000, removeOnFail: 1000, ...(options || {}) } })),
		);
	}

	async onModuleDestroy() {
		await this.worker?.close();
		await this.events?.close();
		await this.queue?.close();
		await this.connection?.quit();
	}
}

