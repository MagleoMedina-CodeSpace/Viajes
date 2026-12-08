import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventario } from '../domain/inventario.entity';
import { InventarioCampo } from '../domain/inventario-campo.entity';
import { dateOnlyToMillis } from '../common/dates';

export interface CampoNuevo {
  titulo: string;
  descripcion?: string | null;
  orden?: number;
}

@Injectable()
export class InventarioRepository {
  constructor(
    @InjectRepository(Inventario) private readonly repo: Repository<Inventario>,
  ) {}

  /** Inventarios con vehículo y campos; vehículo y fechas opcionales. */
  buscar(
    vehiculoId?: number | null,
    desde?: string,
    hasta?: string,
  ): Promise<Inventario[]> {
    const qb = this.repo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.vehiculo', 'vehiculo')
      .leftJoinAndSelect('i.campos', 'campos')
      .orderBy('i.fecha', 'DESC')
      .addOrderBy('i.id', 'DESC');

    if (vehiculoId != null && Number.isFinite(vehiculoId) && vehiculoId > 0) {
      qb.andWhere('i.vehiculo_id = :vehiculoId', { vehiculoId });
    }
    if (desde && hasta) {
      qb.andWhere('i.fecha BETWEEN :desde AND :hasta', {
        desde: dateOnlyToMillis(desde),
        hasta: dateOnlyToMillis(hasta),
      });
    }
    return qb.getMany();
  }

  findById(id: number): Promise<Inventario | null> {
    return this.repo.findOne({
      where: { id },
      relations: { vehiculo: true, campos: true },
    });
  }

  existsById(id: number): Promise<boolean> {
    return this.repo.createQueryBuilder('i').where('id = :id', { id }).getExists();
  }

  /** Guarda el inventario y reemplaza sus campos multipropósito. */
  async guardar(inventario: Inventario, campos: CampoNuevo[]): Promise<Inventario> {
    const base = await this.repo.save(inventario);
    await this.repo.manager
      .createQueryBuilder()
      .delete()
      .from(InventarioCampo)
      .where('inventario_id = :id', { id: base.id })
      .execute();

    if (campos.length) {
      const filas = campos.map((c, indice) => {
        const fila = new InventarioCampo();
        fila.inventario = base;
        fila.titulo = c.titulo;
        fila.descripcion = c.descripcion ?? null;
        fila.orden = c.orden ?? indice;
        return fila;
      });
      await this.repo.manager.save(filas);
    }
    return (await this.findById(base.id))!;
  }

  async deleteById(id: number): Promise<void> {
    await this.repo.manager
      .createQueryBuilder()
      .delete()
      .from(InventarioCampo)
      .where('inventario_id = :id', { id })
      .execute();
    await this.repo.delete(id);
  }
}
