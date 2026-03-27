import { Controller, Get, Param, Post, Req, Res, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { AttachmentsService } from './attachments.service';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

function extLower(name: string) {
  const ext = path.extname(name || '').toLowerCase();
  return ext.startsWith('.') ? ext.slice(1) : ext;
}

@Controller()
@UseGuards(JwtAuthGuard)
export class AttachmentsController {
  constructor(private cfg: ConfigService, private svc: AttachmentsService) {}

  @Post('requests/:id/attachments')
  @UseInterceptors(FileInterceptor('file'))
  async uploadOda(
    @Req() req: any,
    @Param('id') requestId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('File mancante');

    // whitelist: pdf + office
    const allowed = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx']);
    const ext = extLower(file.originalname);
    if (!allowed.has(ext)) {
      throw new BadRequestException(`Estensione non ammessa: .${ext} (ammessi: pdf, doc, docx, xls, xlsx)`);
    }

    // 20MB
    const maxBytes = 20 * 1024 * 1024;
    if (file.size > maxBytes) throw new BadRequestException('File troppo grande (max 20MB)');

    const uploadRoot = this.cfg.get<string>('UPLOAD_ROOT')!;
    const dir = path.join(uploadRoot, requestId);
    fs.mkdirSync(dir, { recursive: true });

    const storedName = `${randomUUID()}_${file.originalname}`;
    const fullPath = path.join(dir, storedName);

    fs.writeFileSync(fullPath, file.buffer);

    return this.svc.create({
      requestId,
      type: 'ODA',
      originalName: file.originalname,
      storedName,
      mimeType: file.mimetype,
      size: file.size,
      storagePath: fullPath,
      uploadedBy: req.user.sub,
    });
  }

  @Get('attachments/:id')
  async download(@Param('id') id: string, @Res() res: any) {
    const a = await this.svc.get(id);
    return res.download(a.storagePath, a.originalName);
  }
}