import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './module/database/database.module';
import { InternalAccountModule } from './internal/account/account.module';
import { TransactionModule } from './module/transaction/transaction.module';

@Module({
  imports: [ConfigModule.forRoot(), TransactionModule, DatabaseModule, InternalAccountModule],
})
export class AppModule {} 