import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Abono } from '../domain/abono.entity';
import { dateOnlyToMillis } from '../common/dates';

@Injectable()
export class AbonoRepository {
  constructor(@InjectRepository(Abono) private readonly repo: Repository<Abono>) {}

  /** Abonos de una empresa con fecha dentro del intervalo (orden cronologico). */
  buscar(empresaId: number, desde: string, hasta: string): Promise<Abono[]> {
    return this.repo.find({
      where: {
        empresa: { id: empresaId },
        fecha: Between(
          new Date(dateOnlyToMillis(desde)),
          new Date(dateOnlyToMillis(hasta)),
        ),
      },
      relations: { empresa: true },
      order: { fecha: 'ASC', id: 'ASC' },
    });
  }

  existsById(id: number): Promise<boolean> {
    return this.repo.createQueryBuilder('a').where('id = :id', { id }).getExists();
  }

  save(abono: Abono): Promise<Abono> {
    return this.repo.save(abono);
  }

  deleteById(id: number): Promise<void> {
    return this.repo.delete(id).then(() => undefined);
  }
}
