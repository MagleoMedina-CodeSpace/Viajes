import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NominaConcepto } from '../domain/nomina-concepto.entity';
import { dateOnlyToMillis } from '../common/dates';

@Injectable()
export class NominaConceptoRepository {
  constructor(
    @InjectRepository(NominaConcepto) private readonly repo: Repository<NominaConcepto>,
  ) {}

  /** Conceptos con fecha dentro del rango indicado (extras y descuentos). */
  buscar(desde?: string, hasta?: string): Promise<NominaConcepto[]> {
    const qb = this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.chofer', 'chofer')
      .orderBy('c.fecha', 'ASC')
      .addOrderBy('c.id', 'ASC');
    if (desde) qb.andWhere('c.fecha >= :desde', { desde: dateOnlyToMillis(desde) });
    if (hasta) qb.andWhere('c.fecha <= :hasta', { hasta: dateOnlyToMillis(hasta) });
    return qb.getMany();
  }

  findById(id: number): Promise<NominaConcepto | null> {
    return this.repo.findOne({ where: { id }, relations: { chofer: true } });
  }

  existsById(id: number): Promise<boolean> {
    return this.repo.createQueryBuilder('c').where('id = :id', { id }).getExists();
  }

  save(concepto: NominaConcepto): Promise<NominaConcepto> {
    return this.repo.save(concepto);
  }

  deleteById(id: number): Promise<void> {
    return this.repo.delete(id).then(() => undefined);
  }
}
