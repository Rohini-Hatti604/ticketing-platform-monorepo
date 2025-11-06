import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type JobDocument = HydratedDocument<Job>;

@Schema({ timestamps: true })
export class Job {
	@Prop({ required: true })
	title: string;

	@Prop({ required: false })
	description?: string;

	@Prop({ required: true, index: true, unique: true })
	externalId: string; // derived from feed GUID or link

	@Prop({ required: true, index: true })
	sourceUrl: string; // feed URL

	@Prop({ required: false })
	company?: string;

	@Prop({ required: false })
	location?: string;

	@Prop({ required: false })
	jobType?: string;

	@Prop({ required: false })
	url?: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);
JobSchema.index({ externalId: 1 }, { unique: true });

