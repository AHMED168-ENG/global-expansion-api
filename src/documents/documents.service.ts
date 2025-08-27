import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ResearchDocument, DocumentDocument } from "./schemas/document.schema";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { SearchDocumentDto } from "./dto/search-document.dto";

@Injectable()
export class DocumentsService {
  constructor(
    @InjectModel(ResearchDocument.name)
    private documentModel: Model<DocumentDocument>
  ) {}

  async create(
    createDocumentDto: CreateDocumentDto
  ): Promise<ResearchDocument> {
    const document = new this.documentModel(createDocumentDto);
    return document.save();
  }

  async findAll(): Promise<ResearchDocument[]> {
    return this.documentModel.find().sort({ createdAt: -1 }).exec();
  }

  async findByProject(projectId: number): Promise<ResearchDocument[]> {
    return this.documentModel
      .find({ projectId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ResearchDocument> {
    const document = await this.documentModel.findById(id).exec();
    if (!document) {
      throw new NotFoundException("Document not found");
    }
    return document;
  }

  async search(searchDto: SearchDocumentDto): Promise<ResearchDocument[]> {
    const query: any = {};

    if (searchDto.projectId) {
      query.projectId = searchDto.projectId;
    }

    if (searchDto.title) {
      query.title = { $regex: searchDto.title, $options: "i" };
    }

    if (searchDto.content) {
      query.content = { $regex: searchDto.content, $options: "i" };
    }

    if (searchDto.tags && searchDto.tags.length > 0) {
      query.tags = { $in: searchDto.tags };
    }

    if (searchDto.country) {
      query.country = searchDto.country;
    }

    return this.documentModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async update(
    id: string,
    updateData: Partial<CreateDocumentDto>
  ): Promise<ResearchDocument> {
    const document = await this.documentModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    return document;
  }

  async remove(id: string): Promise<void> {
    const result = await this.documentModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException("Document not found");
    }
  }

  async getDocumentCountByCountry(): Promise<Record<string, number>> {
    const pipeline = [
      {
        $group: {
          _id: "$country",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          country: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ];

    const results = await this.documentModel.aggregate(pipeline).exec();

    const countByCountry: Record<string, number> = {};
    results.forEach((result) => {
      if (result.country) {
        countByCountry[result.country] = result.count;
      }
    });

    return countByCountry;
  }

  async getDocumentsByProjectIds(
    projectIds: number[]
  ): Promise<ResearchDocument[]> {
    return this.documentModel.find({ projectId: { $in: projectIds } }).exec();
  }
}
