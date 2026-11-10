import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TituloServicio } from '../domain/titulo-servicio.entity';

@Injectable()
export class TituloServicioRepository {
  constructor(
    @InjectRepository(TituloServicio) private readonly repo: Repository<TituloServicio>,
  ) {}

  /** Solo los activos: los ocultos siguen ligados a servicios historicos. */
  findAll(): Promise<TituloServicio[]> {
    return this.repo.find({
      where: { eliminado: false },
      order: { nombre: 'ASC' },
    });
  }

  findById(id: number): Promise<TituloServicio | null> {
    return this.repo.findOneBy({ id });
  }

  /** SQLite no pliega mayúsculas con acentos: se compara en JS. */
  async existsByNombreIgnoreCase(nombre: string): Promise<boolean> {
    const lista = await this.repo.find({ select: { nombre: true } });
    const objetivo = nombre.trim().toLocaleLowerCase('es');
    return lista.some((t) => (t.nombre ?? '').toLocaleLowerCase('es') === objetivo);
  }

  existsById(id: number): Promise<boolean> {
    return this.repo.createQueryBuilder('t').where('id = :id', { id }).getExists();
  }

  save(titulo: TituloServicio): Promise<TituloServicio> {
    return this.repo.save(titulo);
  }

  /** Oculta el título del frontend sin borrarlo de la base. */
  ocultar(id: number): Promise<void> {
    return this.repo.update(id, { eliminado: true }).then(() => undefined);
  }
}
