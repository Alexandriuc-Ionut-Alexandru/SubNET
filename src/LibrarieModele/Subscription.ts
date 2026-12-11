import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './User';
import { Plan } from './Plan';
import { Invoice } from './Invoice';

@Entity({ name: 'subscriptions' })
export class Subscription {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  // Cheie straina -> users(id)
  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (u) => u.subscriptions, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // Cheie straina -> plans(plan_code)
  @Column({ name: 'plan_code', type: 'varchar', length: 50 })
  planCode: string;

  // eager: true => planul este incarcat automat (JOIN) la orice find() pe subscriptions
  @ManyToOne(() => Plan, (p) => p.subscriptions, { nullable: false, eager: true })
  @JoinColumn({ name: 'plan_code' })
  plan: Plan;

  @Column({ name: 'status', type: 'varchar', length: 30 })
  status: string;

  @Column({ name: 'due_date', type: 'timestamptz' })
  dueDate: Date;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'monthly_changes_used', type: 'int', default: 0 })
  monthlyChangesUsed: number;

  @OneToMany(() => Invoice, (i) => i.subscription)
  invoices: Invoice[];
}
