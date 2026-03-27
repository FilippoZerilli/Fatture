import { Controller, Get, Param, Patch, Post, Req, Res, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../auth/admin.guard';
import { RequestsService } from './requests.service';
import { buildRequestPdf } from './pdf';

@Controller('requests')
@UseGuards(JwtAuthGuard)
export class RequestsController {
  constructor(private svc: RequestsService) {}

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.svc.createDraft(req.user.sub, body);
  }

  @Get()
  list(@Req() req: any) {
    return this.svc.list(req.user);
  }

  @Get(':id')
  get(@Req() req: any, @Param('id') id: string) {
    return this.svc.getById(id, req.user);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.svc.updateDraft(id, req.user, body);
  }

  @Post(':id/submit')
  submit(@Req() req: any, @Param('id') id: string) {
    return this.svc.submit(id, req.user);
  }

  @Post(':id/approve')
  @UseGuards(AdminGuard)
  approve(@Param('id') id: string) {
    return this.svc.approve(id);
  }

  @Post(':id/mark-invoiced')
  @UseGuards(AdminGuard)
  markInvoiced(@Param('id') id: string) {
    return this.svc.setStatus(id, 'FATTURATA');
  }

  @Get(':id/pdf')
  async pdf(@Req() req: any, @Param('id') id: string, @Res() res: any) {
    const r = await this.svc.getById(id, req.user);
    const buf = await buildRequestPdf(r);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="richiesta_${r.progressivo}.pdf"`);
    return res.send(buf);
  }
}