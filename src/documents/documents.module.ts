// src/documents/documents.module.ts
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { DocumentsController } from "./documents.controller";
import { DocumentsService } from "./documents.service";
import { ResearchDocument, DocumentSchema } from "./schemas/document.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ResearchDocument.name, schema: DocumentSchema },
    ]),
  ],
  controllers: [DocumentsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
