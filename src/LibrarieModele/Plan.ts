import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { Subscription } from './Subscription';

@Entity({ name: 'plans' })
export class Plan {
  // Cheie primara naturala (nu este generata): 'starter', 'pro', ...
  @PrimaryColumn({ name: 'plan_code', type: 'varchar', length: 50 })
  planCode: string;

  @Column({ name: 'name', type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'max_zones', type: 'int', default: 2 })
  maxZones: number;

  @Column({ name: 'max_monthly_changes', type: 'int', default: 10 })
  maxMonthlyChanges: number;

  // pg intoarce NUMERIC ca string, pentru a nu pierde precizia
  @Column({ name: 'price', type: 'numeric', precision: 10, scale: 2, default: 0 })
  price: string;

  @OneToMany(() => Subscription, (s) => s.plan)
  subscriptions: Subscription[];
}
