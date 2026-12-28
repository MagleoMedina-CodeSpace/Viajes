import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { ServicioEspecial } from '../domain/servicio-especial.entity';
import { dateOnlyToMillis } from '../common/dates';

@Injectable()
export class ServicioEspecialRepository {
  constructor(
    @InjectRepository(ServicioEspecial) private readonly repo: Repository<ServicioEspecial>,
  ) {}

  /** Filtros combinables: título y/o intervalo de fechas (YYYY-MM-DD). */
  buscar(tituloId?: number | null, desde?: string, hasta?: string): Promise<ServicioEspecial[]> {
    const where: Record<string, unknown> = {};
    if (tituloId != null && Number.isFinite(tituloId) && tituloId > 0) {
      where.tituloServicio = { id: tituloId };
    }
    if (desde && hasta) {
      where.fecha = Between(
        new Date(dateOnlyToMillis(desde)),
        new Date(dateOnlyToMillis(hasta)),
      );
    }
    return this.repo.find({
      where,
      relations: { tituloServicio: true, vehiculo: true, chofer: true },
      order: { fecha: 'DESC', id: 'DESC' },
    });
  }

  /** Servicios especiales para la nómina: filtros opcionales por fecha y chofer. */
  buscarNomina(
    desde?: string,
    hasta?: string,
    choferId?: number | null,
  ): Promise<ServicioEspecial[]> {
    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.chofer', 'chofer')
      .leftJoinAndSelect('s.vehiculo', 'vehiculo')
      .leftJoinAndSelect('s.tituloServicio', 'tituloServicio')
      .orderBy('s.fecha', 'ASC')
      .addOrderBy('s.id', 'ASC');
    if (choferId != null && Number.isFinite(choferId) && choferId > 0) {
      qb.andWhere('s.chofer_id = :choferId', { choferId });
    }
    if (desde) {
      qb.andWhere('s.fecha >= :desde', { desde: dateOnlyToMillis(desde) });
    }
    if (hasta) {
      qb.andWhere('s.fecha <= :hasta', { hasta: dateOnlyToMillis(hasta) });
    }
    return qb.getMany();
  }

  findById(id: number): Promise<ServicioEspecial | null> {
    return this.repo.findOne({
      where: { id },
      relations: { tituloServicio: true, vehiculo: true, chofer: true },
    });
  }

  save(servicio: ServicioEspecial): Promise<ServicioEspecial> {
    return this.repo.save(servicio);
  }

  deleteById(id: number): Promise<void> {
    return this.repo.delete(id).then(() => undefined);
  }
}
