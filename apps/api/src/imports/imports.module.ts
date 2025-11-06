import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ImportsService } from './imports.service';
import { ImportsController } from './imports.controller';
import { Job, JobSchema } from './schemas/job.schema';
import { ImportLog, ImportLogSchema } from './schemas/import-log.schema';
import { QueueService } from './queue.service';

@Module({
	imports: [
		ConfigModule,
		MongooseModule.forFeature([
			{ name: Job.name, schema: JobSchema },
			{ name: ImportLog.name, schema: ImportLogSchema },
		]),
	],
	controllers: [ImportsController],
	providers: [ImportsService, QueueService],
})
export class ImportsModule {}

