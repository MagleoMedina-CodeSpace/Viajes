import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Inventario } from './inventario.entity';

/** Campo multipropósito del inventario: título libre + descripción breve. */
@Entity('inventario_campos')
export class InventarioCampo {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Inventario, (inventario) => inventario.campos, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'inventario_id' })
  inventario: Inventario;

  @Column({ type: 'varchar', length: 100 })
  titulo: string;

  @Column({ type: 'varchar', length: 300, nullable: true })
  descripcion?: string | null;

  @Column({ type: 'integer', default: 0 })
  orden: number;
}
