import { Controller, Post, Get, Param, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PhotosService } from './photos.service';
import { Photo } from './entities/photo.entity';

@Controller('api/cases/:caseId/photos')
export class PhotosController {
    constructor(private readonly photosService: PhotosService) { }

    @Get()
    findAll(@Param('caseId') caseId: string): Promise<Photo[]> {
        return this.photosService.findByCaseId(caseId);
    }

    @Post()
    @UseInterceptors(FileInterceptor('file'))
    upload(
        @Param('caseId') caseId: string,
        @UploadedFile() file: Express.Multer.File,
        @Body('type') type: string,
    ): Promise<Photo> {
        return this.photosService.upload(caseId, file, type);
    }
}
