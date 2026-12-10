import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EtiquetaMantenimiento } from '../domain/etiqueta-mantenimiento.entity';

@Injectable()
export class EtiquetaMantenimientoRepository {
  constructor(
    @InjectRepository(EtiquetaMantenimiento)
    private readonly repo: Repository<EtiquetaMantenimiento>,
  ) {}

  /** Etiquetas con su vehículo; filtro opcional por vehículo. */
  buscar(vehiculoId?: number | null): Promise<EtiquetaMantenimiento[]> {
    const qb = this.repo
      .createQueryBuilder('e')
      .leftJoinAndSelect('e.vehiculo', 'vehiculo')
      .orderBy('e.fecha', 'DESC')
      .addOrderBy('e.id', 'DESC');
    if (vehiculoId != null && Number.isFinite(vehiculoId) && vehiculoId > 0) {
      qb.andWhere('e.vehiculo_id = :vehiculoId', { vehiculoId });
    }
    return qb.getMany();
  }

  findById(id: number): Promise<EtiquetaMantenimiento | null> {
    return this.repo.findOne({ where: { id }, relations: { vehiculo: true } });
  }

  existsById(id: number): Promise<boolean> {
    return this.repo.createQueryBuilder('e').where('id = :id', { id }).getExists();
  }

  save(etiqueta: EtiquetaMantenimiento): Promise<EtiquetaMantenimiento> {
    return this.repo.save(etiqueta);
  }

  async deleteById(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
