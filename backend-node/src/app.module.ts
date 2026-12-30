import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';
import { Chofer } from './domain/chofer.entity';
import { Empresa } from './domain/empresa.entity';
import { Abono } from './domain/abono.entity';
import { Gasto } from './domain/gasto.entity';
import { GastoGasoil } from './domain/gasto-gasoil.entity';
import { GasoilEstacionario } from './domain/gasoil-estacionario.entity';
import { GastoImpuesto } from './domain/gasto-impuesto.entity';
import { GastoVario } from './domain/gasto-vario.entity';
import { Ingreso } from './domain/ingreso.entity';
import { Punto } from './domain/punto.entity';
import { Recorrido } from './domain/recorrido.entity';
import { Tasa } from './domain/tasa.entity';
import { TituloGasto } from './domain/titulo-gasto.entity';
import { TituloImpuesto } from './domain/titulo-impuesto.entity';
import { TituloViaje } from './domain/titulo-viaje.entity';
import { TituloServicio } from './domain/titulo-servicio.entity';
import { ServicioEspecial } from './domain/servicio-especial.entity';
import { Inventario } from './domain/inventario.entity';
import { InventarioCampo } from './domain/inventario-campo.entity';
import { EtiquetaMantenimiento } from './domain/etiqueta-mantenimiento.entity';
import { NominaConcepto } from './domain/nomina-concepto.entity';
import { Vehiculo } from './domain/vehiculo.entity';
import { Viaje } from './domain/viaje.entity';
import { Servicio } from './domain/servicio.entity';
import { GastoServicio } from './domain/gasto-servicio.entity';
import { ChoferRepository } from './repo/chofer.repository';
import { EmpresaRepository } from './repo/empresa.repository';
import { AbonoRepository } from './repo/abono.repository';
import { ServicioRepository } from './repo/servicio.repository';
import { GastoGasoilRepository } from './repo/gasto-gasoil.repository';
import { GasoilEstacionarioRepository } from './repo/gasoil-estacionario.repository';
import { GastoImpuestoRepository } from './repo/gasto-impuesto.repository';
import { GastoVarioRepository } from './repo/gasto-vario.repository';
import { IngresoRepository } from './repo/ingreso.repository';
import { PuntoRepository } from './repo/punto.repository';
import { RecorridoRepository } from './repo/recorrido.repository';
import { TasaRepository } from './repo/tasa.repository';
import { TituloGastoRepository } from './repo/titulo-gasto.repository';
import { TituloImpuestoRepository } from './repo/titulo-impuesto.repository';
import { TituloViajeRepository } from './repo/titulo-viaje.repository';
import { TituloServicioRepository } from './repo/titulo-servicio.repository';
import { ServicioEspecialRepository } from './repo/servicio-especial.repository';
import { InventarioRepository } from './repo/inventario.repository';
import { EtiquetaMantenimientoRepository } from './repo/etiqueta-mantenimiento.repository';
import { NominaConceptoRepository } from './repo/nomina-concepto.repository';
import { VehiculoRepository } from './repo/vehiculo.repository';
import { ViajeRepository } from './repo/viaje.repository';
import { TasaService } from './service/tasa.service';
import { ExportService } from './service/export.service';
import { GastosGasoilService } from './service/gastos-gasoil.service';
import { GasoilEstacionarioService } from './service/gasoil-estacionario.service';
import { GastosImpuestosService } from './service/gastos-impuestos.service';
import { GastosVariosService } from './service/gastos-varios.service';
import { IngresosService } from './service/ingresos.service';
import { ReporteEmpresaService } from './service/reporte-empresa.service';
import { RelacionReportesService } from './service/relacion-reportes.service';
import { ServiciosEspecialesService } from './service/servicios-especiales.service';
import { InventarioPdfService } from './service/inventario-pdf.service';
import { EtiquetaPdfService } from './service/etiqueta-pdf.service';
import { ServiciosService } from './service/servicios.service';
import { InspeccionPdfService } from './service/inspeccion-pdf.service';
import { TursoSyncService } from './service/turso-sync.service';
import { TotalReparacionService } from './service/total-reparacion.service';
import { StockGasoilService } from './service/stock-gasoil.service';
import { ServiciosController } from './web/servicios.controller';
import { ChoferController } from './web/choferes.controller';
import { EmpresaController } from './web/empresas.controller';
import { GastoGasoilController } from './web/gastos-gasoil.controller';
import { GasoilEstacionarioController } from './web/gasoil-estacionario.controller';
import { GastoImpuestoController } from './web/gastos-impuestos.controller';
import { GastoVarioController } from './web/gastos-varios.controller';
import { IngresoController } from './web/ingresos.controller';
import { PuntoController } from './web/puntos.controller';
import { RecorridoController } from './web/recorridos.controller';
import { TituloGastoController } from './web/titulos-gasto.controller';
import { TituloImpuestoController } from './web/titulos-impuesto.controller';
import { TituloViajeController } from './web/titulos-viaje.controller';
import { TituloServicioController } from './web/titulos-servicio.controller';
import { ServicioEspecialController } from './web/servicios-especiales.controller';
import { NominaController } from './web/nomina.controller';
import { NominaService } from './service/nomina.service';
import { InventariosController } from './web/inventarios.controller';
import { EtiquetasController } from './web/etiquetas.controller';
import { VehiculoController } from './web/vehiculos.controller';
import { ViajeController } from './web/viajes.controller';
import { TasaController } from './web/tasa.controller';
import { ExportController } from './web/export.controller';
import { RelacionController } from './web/relacion.controller';
import { SyncController } from './web/sync.controller';
import { SistemaController } from './web/sistema.controller';
import { AbonosController } from './web/abonos.controller';
import { ApiExceptionFilter } from './web/api-exception.filter';
import { JsonNonNullInterceptor } from './common/json-nonnull.interceptor';
import { DbSaverService } from './common/db-saver.service';
import { ApiValidationException } from './web/api-exception';

const ENTIDADES = [
  Abono,
  Servicio,
  GastoServicio,
  Chofer,
  Empresa,
  Gasto,
  GastoGasoil,
  GasoilEstacionario,
  GastoImpuesto,
  GastoVario,
  Ingreso,
  Punto,
  Recorrido,
  Tasa,
  TituloGasto,
  TituloImpuesto,
  TituloViaje,
  TituloServicio,
  ServicioEspecial,
  Inventario,
  InventarioCampo,
  EtiquetaMantenimiento,
  NominaConcepto,
  Vehiculo,
  Viaje,
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'sqljs',
        location: config.get<string>('DB_PATH') ?? 'data/viajes.db',
        // Sin autoSave: exporta la base COMPLETA y la escribe de forma sincrona
        // tras CADA operacion, lo que satura el backend con bases grandes.
        // El volcado agrupado lo hace DbSaverService (ver tambien pull de Turso).
        autoSave: false,
        entities: ENTIDADES,
        synchronize: false,
      }),
    }),
    TypeOrmModule.forFeature(ENTIDADES),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', '..', 'frontend', 'dist'),
      exclude: ['/api/{*path}'],
    }),
  ],
  controllers: [
    AbonosController,
    ServiciosController,
    ChoferController,
    EmpresaController,
    GastoGasoilController,
    GasoilEstacionarioController,
    GastoImpuestoController,
    GastoVarioController,
    IngresoController,
    PuntoController,
    RecorridoController,
    TituloGastoController,
    TituloImpuestoController,
    TituloViajeController,
    TituloServicioController,
    ServicioEspecialController,
    NominaController,
    InventariosController,
    EtiquetasController,
    VehiculoController,
    ViajeController,
    TasaController,
    ExportController,
    RelacionController,
    SyncController,
    SistemaController,
  ],
  providers: [
    AbonoRepository,
    ServicioRepository,
    ChoferRepository,
    EmpresaRepository,
    GastoGasoilRepository,
    GasoilEstacionarioRepository,
    GastoImpuestoRepository,
    GastoVarioRepository,
    IngresoRepository,
    PuntoRepository,
    RecorridoRepository,
    TasaRepository,
    TituloGastoRepository,
    TituloImpuestoRepository,
    TituloViajeRepository,
    TituloServicioRepository,
    ServicioEspecialRepository,
    InventarioRepository,
    InventarioPdfService,
    EtiquetaMantenimientoRepository,
    NominaConceptoRepository,
    EtiquetaPdfService,
    VehiculoRepository,
    ViajeRepository,
    TasaService,
    ExportService,
    GastosGasoilService,
    GasoilEstacionarioService,
    GastosImpuestosService,
    GastosVariosService,
    IngresosService,
    ReporteEmpresaService,
    RelacionReportesService,
    ServiciosEspecialesService,
    NominaService,
    ServiciosService,
    InspeccionPdfService,
    TursoSyncService,
    TotalReparacionService,
    StockGasoilService,
    DbSaverService,
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        transform: true,
        exceptionFactory: (errors) => {
          const fields: Record<string, string> = {};
          for (const error of errors) {
            if (!(error.property in fields)) {
              fields[error.property] =
                Object.values(error.constraints ?? {})[0] ?? 'Datos invalidos';
            }
          }
          return new ApiValidationException(fields);
        },
      }),
    },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: JsonNonNullInterceptor },
  ],
})
export class AppModule {}