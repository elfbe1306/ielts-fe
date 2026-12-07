import { GenerateCorrectionsRequest, GenerateCorrectionsResponse, GenerateGradeRequest, GenerateGradeResponse } from "@/types/writing-correction-type";
import { http } from "./http";

export const writingAiApi = {
    generateCorrections: (request: GenerateCorrectionsRequest) =>
        http.post<GenerateCorrectionsResponse>("/api/writing-ai/corrections", request),

    generateGrade: (request: GenerateGradeRequest) =>
        http.post<GenerateGradeResponse>("/api/writing-ai/grade", request),
};