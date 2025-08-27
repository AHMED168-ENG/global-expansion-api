import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document as MongooseDocument } from 'mongoose';

export type DocumentDocument = ResearchDocument & MongooseDocument;

@Schema({ timestamps: true })
export class ResearchDocument {
  @Prop({ required: true })
  projectId: number;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ required: true })
  fileType: string;

  @Prop()
  uploadedBy: string;

  @Prop()
  fileSize: number;

  @Prop()
  country: string;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const DocumentSchema = SchemaFactory.createForClass(ResearchDocument);