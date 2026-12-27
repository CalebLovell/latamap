#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1b567e56d790683565ec8b8a8987a33cb179b69c56b6f26be9013ca14b940377/contract';
import endContract from '../../snapshots/1b567e56d790683565ec8b8a8987a33cb179b69c56b6f26be9013ca14b940377/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Country',
        columns: [
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Leader',
        columns: [
          col('countryId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('leaning', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('leaningSource', 'text', {
            notNull: true,
            default: lit('latamap'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('leaningSourceUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('leftOffice', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('party', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rulerType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('tookOffice', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'RegimePeriod',
        columns: [
          col('countryId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('endYear', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('regime', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('source', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sourceUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('startYear', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Leader',
        index: 'Leader_countryId_idx',
        columns: ['countryId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Leader',
        index: 'Leader_createdAt_idx',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Leader',
        index: 'Leader_tookOffice_idx',
        columns: ['tookOffice'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'RegimePeriod',
        index: 'RegimePeriod_countryId_idx',
        columns: ['countryId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Leader',
        foreignKey: {
          name: 'Leader_countryId_fkey',
          columns: ['countryId'],
          references: { schema: 'public', table: 'Country', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'RegimePeriod',
        foreignKey: {
          name: 'RegimePeriod_countryId_fkey',
          columns: ['countryId'],
          references: { schema: 'public', table: 'Country', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
