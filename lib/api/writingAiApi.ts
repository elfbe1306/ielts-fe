import { GenerateCorrectionsRequest, GenerateCorrectionsResponse } from "@/types/writing-correction-type";
import { http } from "./http";

export const writingAiApi = {
    generateCorrections: (request: GenerateCorrectionsRequest) =>
        http.post<GenerateCorrectionsResponse>("/api/writing-ai/corrections", request),
};