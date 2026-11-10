import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { TituloServicio } from '../domain/titulo-servicio.entity';
import { TituloServicioRepository } from '../repo/titulo-servicio.repository';
import { tituloServicioJson } from '../common/serialize';
import { ApiException } from './api-exception';

export class TituloServicioRequest {
  @IsNotEmpty({ message: 'El nombre del título es obligatorio' })
  @IsString()
  @MaxLength(100)
  nombre: string;
}

@Controller('api/titulos-servicio')
export class TituloServicioController {
  constructor(private readonly repo: TituloServicioRepository) {}

  @Get()
  listar() {
    return this.repo.findAll().then((lista) => lista.map(tituloServicioJson));
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  crear(@Body() req: TituloServicioRequest) {
    const nombre = req.nombre.trim();
    if (!nombre) {
      throw new ApiException(400, 'El nombre del título es obligatorio');
    }
    return this.validarDuplicado(nombre).then(() => {
      const titulo = new TituloServicio();
      titulo.nombre = nombre;
      return this.repo.save(titulo).then(tituloServicioJson);
    });
  }

  @Put(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() req: TituloServicioRequest) {
    return this.repo.findById(id).then((titulo) => {
      if (!titulo) throw new ApiException(404, 'Título de servicio especial no encontrado');
      const nombre = req.nombre.trim();
      if (!nombre) {
        throw new ApiException(400, 'El nombre del título es obligatorio');
      }
      return this.validarDuplicado(
        nombre,
        nombre.toLowerCase() === titulo.nombre.toLowerCase(),
      ).then(() => {
        titulo.nombre = nombre;
        return this.repo.save(titulo).then(tituloServicioJson);
      });
    });
  }

  /** Soft delete: el título se oculta; los servicios históricos lo conservan. */
  @Delete(':id')
  async eliminar(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.repo.existsById(id))) {
      throw new ApiException(404, 'Título de servicio especial no encontrado');
    }
    await this.repo.ocultar(id);
  }

  private validarDuplicado(nombre: string, esLaMisma = false) {
    return this.repo.existsByNombreIgnoreCase(nombre).then((existe) => {
      if (existe && !esLaMisma) {
        throw new ApiException(409, 'Ya existe el título ' + nombre);
      }
    });
  }
}
