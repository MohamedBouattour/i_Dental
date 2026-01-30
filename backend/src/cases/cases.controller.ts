import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { CasesService } from './cases.service';
import { Case } from './entities/case.entity';

@Controller('api/cases')
export class CasesController {
    constructor(private readonly casesService: CasesService) { }

    @Get()
    findAll(@Query('status') status?: string): Promise<Case[]> {
        return this.casesService.findAll(status);
    }

    @Get(':id')
    findOne(@Param('id') id: string): Promise<Case> {
        return this.casesService.findOne(id);
    }

    @Post()
    create(@Body() createCaseDto: any): Promise<Case> {
        return this.casesService.create(createCaseDto);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateCaseDto: any): Promise<Case> {
        return this.casesService.update(id, updateCaseDto);
    }

    @Post(':id/analyze')
    analyzeCase(@Param('id') id: string): Promise<any> {
        return this.casesService.analyze(id);
    }
}
