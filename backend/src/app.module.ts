import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CasesModule } from './cases/cases.module';
import { PhotosModule } from './photos/photos.module';
import { AnalysisModule } from './analysis/analysis.module';
import { Case } from './cases/entities/case.entity';
import { Photo } from './photos/entities/photo.entity';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        ServeStaticModule.forRoot({
            rootPath: join(__dirname, '..', 'uploads'),
            serveRoot: '/uploads',
        }),
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'mysql',
                host: 'localhost',
                port: 3306,
                username: 'root',
                password: '', // Default for XAMPP/WAMP, change if needed
                database: 'idental_db',
                entities: [Case, Photo],
                synchronize: true, // Auto-create tables (dev only)
            }),
            inject: [ConfigService],
        }),
        CasesModule,
        PhotosModule,
        AnalysisModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
