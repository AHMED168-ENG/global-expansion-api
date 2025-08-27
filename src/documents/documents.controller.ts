import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Request,
} from "@nestjs/common";
import { DocumentsService } from "./documents.service";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { SearchDocumentDto } from "./dto/search-document.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { UserRole } from "../common/enums/user-role.enum";

@Controller("documents")
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  create(@Body() createDocumentDto: CreateDocumentDto, @Request() req) {
    // Set uploadedBy to current user's email
    createDocumentDto.uploadedBy = req.user.email;
    return this.documentsService.create(createDocumentDto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.documentsService.findAll();
  }

  @Get("search")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  search(@Query() searchDto: SearchDocumentDto) {
    return this.documentsService.search(searchDto);
  }

  @Get("project/:projectId")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  findByProject(@Param("projectId") projectId: string) {
    return this.documentsService.findByProject(+projectId);
  }

  @Get(":id")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  findOne(@Param("id") id: string) {
    return this.documentsService.findOne(id);
  }

  @Patch(":id")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  update(
    @Param("id") id: string,
    @Body() updateData: Partial<CreateDocumentDto>
  ) {
    return this.documentsService.update(id, updateData);
  }

  @Delete(":id")
  @Roles(UserRole.CLIENT, UserRole.ADMIN)
  remove(@Param("id") id: string) {
    return this.documentsService.remove(id);
  }
}
