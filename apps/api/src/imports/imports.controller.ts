import { Controller, Get, Post, Query } from '@nestjs/common';
import { ImportsService } from './imports.service';

@Controller('imports')
export class ImportsController {
	constructor(private readonly importsService: ImportsService) {}

	@Post('trigger')
	async triggerAll() {
		return this.importsService.triggerAllFeedsImport();
	}

	@Post('trigger-feed')
	async triggerOne(@Query('url') url: string) {
		if (!url) return { error: 'url is required' } as any;
		const enqueued = await this.importsService.enqueueFeed(url);
		return { enqueued };
	}

	@Get('logs')
	async listLogs(@Query('limit') limit?: string) {
		return this.importsService.listLogs(limit ? Number(limit) : 100);
	}
}

