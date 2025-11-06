import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ImportLogDocument = HydratedDocument<ImportLog>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class ImportLog {
	@Prop({ required: true })
	fileName: string; // feed URL

	@Prop({ required: true })
	timestamp: Date;

	@Prop({ required: true, default: 0 })
	totalFetched: number;

	@Prop({ required: true, default: 0 })
	totalImported: number;

	@Prop({ required: true, default: 0 })
	newJobs: number;

	@Prop({ required: true, default: 0 })
	updatedJobs: number;

	@Prop({ required: true, default: 0 })
	failedJobs: number;

	@Prop({ type: [String], default: [] })
	failureReasons: string[];
}

export const ImportLogSchema = SchemaFactory.createForClass(ImportLog);
ImportLogSchema.index({ timestamp: -1 });

