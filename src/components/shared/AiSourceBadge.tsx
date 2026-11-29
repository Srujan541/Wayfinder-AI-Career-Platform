import { Bot, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ResponseSource } from "@/types/career";

interface AiSourceBadgeProps {
  source: ResponseSource;
  fallbackReason?: string;
}

/**
 * Transparently labels whether recommendations came from live Gemini AI or deterministic fallback.
 */
export function AiSourceBadge({ source, fallbackReason }: AiSourceBadgeProps) {
  if (source === "ai") {
    return (
      <Badge variant="emerald" title="Generated live via server-side Gemini API">
        <Bot className="h-3.5 w-3.5" />
        Gemini AI Tailored
      </Badge>
    );
  }

  return (
    <Badge
      variant="amber"
      title={fallbackReason || "Generated using Wayfinder's deterministic rule engine"}
    >
      <Cpu className="h-3.5 w-3.5" />
      Smart Deterministic Fallback
    </Badge>
  );
}
