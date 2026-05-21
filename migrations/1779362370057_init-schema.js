/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createExtension('uuid-ossp', { ifNotExists: true });

  pgm.createTable('users', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('uuid_generate_v4()') },
    phone_number: { type: 'varchar(20)', notNull: true, unique: true },
    password_hash: { type: 'varchar(255)', notNull: true },
    display_name: { type: 'varchar(100)' },
    preferred_lang: { type: 'varchar(5)', default: 'en' },
    status: { type: 'varchar(20)', notNull: true, default: 'pending' }, // pending, active, frozen
    sec_acknowledged: { type: 'boolean', notNull: true, default: false },
    wallet_provider: { type: 'varchar(50)' },
    wallet_reference: { type: 'varchar(255)' },
    created_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
  });

  pgm.createTable('id_verifications', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('uuid_generate_v4()') },
    user_id: { type: 'uuid', notNull: true, references: '"users"', onDelete: 'cascade' },
    id_type: { type: 'varchar(50)' },
    id_number: { type: 'varchar(100)' },
    ocr_data: { type: 'jsonb' },
    status: { type: 'varchar(20)', notNull: true, default: 'pending' }, // pending, verified, rejected
    rejection_reason: { type: 'text' },
    verified_at: { type: 'timestamp' },
    created_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', notNull: true, default: pgm.func('current_timestamp') },
  });

  pgm.createIndex('id_verifications', 'user_id');
};

exports.down = (pgm) => {
  pgm.dropTable('id_verifications');
  pgm.dropTable('users');
  pgm.dropExtension('uuid-ossp');
};
