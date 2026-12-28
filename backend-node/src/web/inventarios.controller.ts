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
  Query,
} from '@nestjs/common';
import { IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';
import { Inventario } from '../domain/inventario.entity';
import { CampoNuevo, InventarioRepository } from '../repo/inventario.repository';
import { VehiculoRepository } from '../repo/vehiculo.repository';
import { inventarioJson } from '../common/serialize';
import { dateOnlyToMillis } from '../common/dates';
import { ApiException, ApiValidationException } from './api-exception';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const PORCENTAJES = new Set([0, 25, 50, 75, 100]);

export class InventarioCampoRequest {
  @IsString({ message: 'El título del campo es obligatorio' })
  @MaxLength(100, { message: 'El título admite hasta 100 caracteres' })
  titulo: string;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La descripción admite hasta 300 caracteres' })
  descripcion?: string;
}

export class InventarioRequest {
  @IsNumber({}, { message: 'El vehículo es obligatorio' })
  vehiculoId: number;

  @IsString({ message: 'La fecha es obligatoria' })
  fecha: string;

  @IsOptional()
  @IsNumber({}, { message: 'El kilometraje debe ser numérico' })
  kilometraje?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El estado de los cauchos debe ser numérico' })
  cauchosPct?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  cauchosObs?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El estado de la batería debe ser numérico' })
  bateriaPct?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  bateriaObs?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El estado de las luces debe ser numérico' })
  lucesPct?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  lucesObs?: string;

  @IsOptional()
  @IsNumber({}, { message: 'El estado del aire debe ser numérico' })
  airePct?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  aireObs?: string;

  @IsOptional()
  gato?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  gatoObs?: string;

  @IsOptional()
  triangulo?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  trianguloObs?: string;

  @IsOptional()
  papeles?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  papelesObs?: string;

  @IsOptional()
  lona?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  lonaObs?: string;

  @IsOptional()
  extintor?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  extintorObs?: string;

  @IsOptional()
  retrovisor?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  retrovisorObs?: string;

  @IsOptional()
  cajaHerramientas?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  cajaHerramientasObs?: string;

  @IsOptional()
  lucesDireccionales?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  lucesDireccionalesObs?: string;

  @IsOptional()
  faros?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  farosObs?: string;

  @IsOptional()
  lucesTraseras?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  lucesTraserasObs?: string;

  @IsOptional()
  @IsString()
  aceiteFecha?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  aceiteObs?: string;

  @IsOptional()
  @IsString()
  filtroFecha?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  filtroObs?: string;

  @IsOptional()
  cintaAmarre?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  cintaAmarreObs?: string;

  @IsOptional()
  cauchoRepuesto?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  cauchoRepuestoObs?: string;

  @IsOptional()
  palancaRueda?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  palancaRuedaObs?: string;

  @IsOptional()
  lucesLaterales?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  lucesLateralesObs?: string;

  @IsOptional()
  reproductor?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  reproductorObs?: string;

  @IsOptional()
  lucesInternas?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  lucesInternasObs?: string;

  @IsOptional()
  manillas?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  manillasObs?: string;

  @IsOptional()
  elevavidrios?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  elevavidriosObs?: string;

  @IsOptional()
  trampaAgua?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'La observación admite hasta 300 caracteres' })
  trampaAguaObs?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Las observaciones admiten hasta 1000 caracteres' })
  observaciones?: string;

  @IsOptional()
  campos?: InventarioCampoRequest[];
}

@Controller('api/inventarios')
export class InventariosController {
  constructor(
    private readonly repo: InventarioRepository,
    private readonly vehiculos: VehiculoRepository,
  ) {}

  @Get()
  listar(
    @Query('vehiculoId') vehiculoId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    this.validarRango(desde, hasta);
    const id = vehiculoId ? Number(vehiculoId) : null;
    return this.repo
      .buscar(id, desde, hasta)
      .then((lista) => lista.map(inventarioJson));
  }

  @Get(':id')
  async detalle(@Param('id', ParseIntPipe) id: number) {
    const inventario = await this.repo.findById(id);
    if (!inventario) throw new ApiException(404, 'Inventario no encontrado');
    return inventarioJson(inventario);
  }

  @HttpCode(HttpStatus.OK)
  @Post()
  crear(@Body() req: InventarioRequest) {
    return this.guardar(new Inventario(), req);
  }

  @Put(':id')
  async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() req: InventarioRequest,
  ) {
    const inventario = await this.repo.findById(id);
    if (!inventario) throw new ApiException(404, 'Inventario no encontrado');
    return this.guardar(inventario, req);
  }

  @Delete(':id')
  async eliminar(@Param('id', ParseIntPipe) id: number) {
    if (!(await this.repo.existsById(id))) {
      throw new ApiException(404, 'Inventario no encontrado');
    }
    await this.repo.deleteById(id);
  }

  private async guardar(inventario: Inventario, req: InventarioRequest) {
    this.validarFecha(req.fecha, 'fecha');
    const idVehiculo = Number(req.vehiculoId);
    if (!Number.isFinite(idVehiculo) || idVehiculo <= 0) {
      throw new ApiValidationException({ vehiculoId: 'Seleccione un vehículo' });
    }
    const vehiculo = await this.vehiculos.findById(idVehiculo);
    if (!vehiculo) throw new ApiException(404, 'Vehículo no encontrado');

    inventario.vehiculo = vehiculo;
    inventario.fecha = new Date(dateOnlyToMillis(req.fecha));
    if (req.kilometraje !== undefined) {
      const km = Number(req.kilometraje);
      if (!Number.isFinite(km) || km < 0) {
        throw new ApiValidationException({ kilometraje: 'El kilometraje debe ser mayor o igual a 0' });
      }
      inventario.kilometraje = km;
    }

    inventario.cauchosPct = this.porcentaje(req.cauchosPct, 'cauchosPct');
    inventario.bateriaPct = this.porcentaje(req.bateriaPct, 'bateriaPct');
    inventario.lucesPct = this.porcentaje(req.lucesPct, 'lucesPct');
    inventario.airePct = this.porcentaje(req.airePct, 'airePct');
    inventario.cauchosObs = this.texto(req.cauchosObs);
    inventario.bateriaObs = this.texto(req.bateriaObs);
    inventario.lucesObs = this.texto(req.lucesObs);
    inventario.aireObs = this.texto(req.aireObs);

    inventario.gato = Boolean(req.gato);
    inventario.triangulo = Boolean(req.triangulo);
    inventario.papeles = Boolean(req.papeles);
    inventario.lona = Boolean(req.lona);
    inventario.extintor = Boolean(req.extintor);
    inventario.gatoObs = this.texto(req.gatoObs);
    inventario.trianguloObs = this.texto(req.trianguloObs);
    inventario.papelesObs = this.texto(req.papelesObs);
    inventario.lonaObs = this.texto(req.lonaObs);
    inventario.extintorObs = this.texto(req.extintorObs);

    inventario.retrovisor = Boolean(req.retrovisor);
    inventario.cajaHerramientas = Boolean(req.cajaHerramientas);
    inventario.lucesDireccionales = Boolean(req.lucesDireccionales);
    inventario.faros = Boolean(req.faros);
    inventario.lucesTraseras = Boolean(req.lucesTraseras);
    inventario.retrovisorObs = this.texto(req.retrovisorObs);
    inventario.cajaHerramientasObs = this.texto(req.cajaHerramientasObs);
    inventario.lucesDireccionalesObs = this.texto(req.lucesDireccionalesObs);
    inventario.farosObs = this.texto(req.farosObs);
    inventario.lucesTraserasObs = this.texto(req.lucesTraserasObs);

    inventario.aceiteFecha = this.fechaOpcional(req.aceiteFecha, 'aceiteFecha');
    inventario.filtroFecha = this.fechaOpcional(req.filtroFecha, 'filtroFecha');
    inventario.aceiteObs = this.texto(req.aceiteObs);
    inventario.filtroObs = this.texto(req.filtroObs);

    inventario.cintaAmarre = Boolean(req.cintaAmarre);
    inventario.cauchoRepuesto = Boolean(req.cauchoRepuesto);
    inventario.palancaRueda = Boolean(req.palancaRueda);
    inventario.lucesLaterales = Boolean(req.lucesLaterales);
    inventario.reproductor = Boolean(req.reproductor);
    inventario.lucesInternas = Boolean(req.lucesInternas);
    inventario.manillas = Boolean(req.manillas);
    inventario.elevavidrios = Boolean(req.elevavidrios);
    inventario.trampaAgua = Boolean(req.trampaAgua);
    inventario.cintaAmarreObs = this.texto(req.cintaAmarreObs);
    inventario.cauchoRepuestoObs = this.texto(req.cauchoRepuestoObs);
    inventario.palancaRuedaObs = this.texto(req.palancaRuedaObs);
    inventario.lucesLateralesObs = this.texto(req.lucesLateralesObs);
    inventario.reproductorObs = this.texto(req.reproductorObs);
    inventario.lucesInternasObs = this.texto(req.lucesInternasObs);
    inventario.manillasObs = this.texto(req.manillasObs);
    inventario.elevavidriosObs = this.texto(req.elevavidriosObs);
    inventario.trampaAguaObs = this.texto(req.trampaAguaObs);

    inventario.observaciones = this.texto(req.observaciones);

    const campos = this.campos(req.campos);
    const guardado = await this.repo.guardar(inventario, campos);
    return inventarioJson(guardado);
  }

  private porcentaje(valor: number | undefined, campo: string): number {
    if (valor === undefined || valor === null) return 0;
    const numero = Number(valor);
    if (!PORCENTAJES.has(numero)) {
      throw new ApiValidationException({ [campo]: 'Use 0, 25, 50, 75 o 100' });
    }
    return numero;
  }

  private texto(valor: string | undefined): string | null {
    const limpio = String(valor ?? '').trim();
    return limpio || null;
  }

  private fechaOpcional(valor: string | undefined, campo: string): Date | null {
    if (!valor) return null;
    this.validarFecha(valor, campo);
    return new Date(dateOnlyToMillis(valor));
  }

  private campos(lista?: InventarioCampoRequest[]): CampoNuevo[] {
    const filas = lista ?? [];
    return filas.map((c, indice) => {
      const titulo = String(c?.titulo ?? '').trim();
      if (!titulo) {
        throw new ApiValidationException({
          [`campos.${indice}.titulo`]: 'El título del campo es obligatorio',
        });
      }
      return {
        titulo,
        descripcion: this.texto(c?.descripcion),
        orden: indice,
      };
    });
  }

  private validarFecha(fecha: string, campo: string) {
    if (!fecha || !FECHA.test(fecha)) {
      throw new ApiValidationException({ [campo]: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
  }

  private validarRango(desde?: string, hasta?: string) {
    if (desde && !FECHA.test(desde)) {
      throw new ApiValidationException({ desde: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
    if (hasta && !FECHA.test(hasta)) {
      throw new ApiValidationException({ hasta: 'Formato de fecha inválido (AAAA-MM-DD)' });
    }
    if (desde && hasta && hasta < desde) {
      throw new ApiValidationException({ hasta: 'La fecha fin no puede ser anterior a la de inicio' });
    }
  }
}
