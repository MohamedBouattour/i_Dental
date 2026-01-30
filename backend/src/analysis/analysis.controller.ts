import { Controller, Post, Body } from '@nestjs/common';
import { AnalysisService, Correlation } from './analysis.service';

@Controller('api/analysis')
export class AnalysisController {
    constructor(private readonly analysisService: AnalysisService) { }

    @Post('correlate')
    correlateSymptoms(@Body() data: { symptoms: string[]; findings: string[] }): Correlation[] {
        return this.analysisService.findCorrelations(data.symptoms, data.findings);
    }
}
