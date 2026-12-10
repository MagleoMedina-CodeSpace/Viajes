import { Controller, Body, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { EstadoSync, TursoSyncService } from '../service/turso-sync.service';

@Controller('api/sync')
export class SyncController {
  constructor(private readonly servicio: TursoSyncService) {}

  /** Ultima sincronizacion con Turso (fecha + exito) para el sidebar. */
  @Get()
  estado(): EstadoSync {
    return this.servicio.estado();
  }

  /** Respaldo a demanda; el sidebar muestra el resultado al terminar. */
  @HttpCode(HttpStatus.OK)
  @Post()
  sincronizar(): Promise<EstadoSync> {
    return this.servicio.sincronizarManual();
  }

  @Post('pull')
  async pull(@Body() body: { password: string }) {
    return this.servicio.pullFromTurso(body.password);
  }

  /** SYNC_LOCAL: trae de Turso sin perder los datos locales. */
  @HttpCode(HttpStatus.OK)
  @Post('merge')
  async merge(@Body() body: { password: string }) {
    return this.servicio.mergeDesdeTurso(body?.password ?? '');
  }
}
