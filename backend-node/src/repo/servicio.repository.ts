import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Servicio } from '../domain/servicio.entity';
import { GastoServicio } from '../domain/gasto-servicio.entity';
import { dateOnlyToMillis } from '../common/dates';

const RELATIONS = { empresa: true, gastos: true };

/** Par (monto Bs, descripción) que se reinserta al guardar un servicio. */
export interface PlanGasto {
  monto: number;
  descripcion: string;
}

@Injectable()
export class ServicioRepository {
  constructor(
    @InjectRepository(Servicio) private readonly repo: Repository<Servicio>,
    @InjectRepository(GastoServicio) private readonly gastos: Repository<GastoServicio>,
  ) {}

  /**
   * Filtros combinables: empresa, intervalo de fechas y texto libre en la
   * descripción. Sin empresa devuelve todas.
   */
  async buscar(
    empresaId?: number | null,
    desde?: string,
    hasta?: string,
    texto?: string,
  ): Promise<Servicio[]> {
    const qb = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.empresa', 'empresa')
      .leftJoinAndSelect('s.gastos', 'gastos')
      .orderBy('s.fecha', 'DESC')
      .addOrderBy('s.id', 'DESC');
    if (empresaId != null && Number.isFinite(empresaId) && empresaId > 0) {
      qb.andWhere('s.empresa_id = :empresaId', { empresaId });
    }
    if (desde && hasta) {
      qb.andWhere('s.fecha BETWEEN :desde AND :hasta', {
        desde: dateOnlyToMillis(desde),
        hasta: dateOnlyToMillis(hasta),
      });
    }
    if (texto && texto.trim()) {
      qb.andWhere('s.descripcion LIKE :texto', { texto: `%${texto.trim()}%` });
    }
    return qb.getMany();
  }

  findById(id: number): Promise<Servicio | null> {
    return this.repo.findOne({ where: { id }, relations: RELATIONS });
  }

  existsById(id: number): Promise<boolean> {
    return this.repo
      .createQueryBuilder('s')
      .where('id = :id', { id })
      .getExists();
  }

  save(servicio: Servicio): Promise<Servicio> {
    return this.repo.save(servicio);
  }

  /** Los gastos se reemplazan completos, igual que en los viajes. */
  async reemplazarGastos(servicio: Servicio, plan: PlanGasto[]): Promise<void> {
    await this.gastos
      .createQueryBuilder()
      .delete()
      .where('servicio_id = :id', { id: servicio.id })
      .execute();
    for (const g of plan) {
      const gasto = new GastoServicio();
      gasto.servicio = servicio;
      gasto.monto = g.monto;
      gasto.descripcion = g.descripcion;
      await this.gastos.insert(gasto);
    }
  }

  async deleteById(id: number): Promise<void> {
    await this.gastos
      .createQueryBuilder()
      .delete()
      .where('servicio_id = :id', { id })
      .execute();
    await this.repo.delete(id);
  }
}
