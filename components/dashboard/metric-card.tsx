"use client"

import type React from "react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface MetricCardProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  change: string
  trend: "up" | "down" | "neutral"
}

export default function MetricCard({ icon: Icon, label, value, change, trend }: MetricCardProps) {
  const trendColor = {
    up: "text-green-600 dark:text-green-400",
    down: "text-red-600 dark:text-red-400",
    neutral: "text-muted-foreground",
  }[trend]

  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : null

  return (
    <div className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-2xl font-bold text-foreground mb-2">{value}</p>
          <div className={`flex items-center gap-1 text-sm ${trendColor}`}>
            {TrendIcon && <TrendIcon className="w-4 h-4" />}
            <span>{change}</span>
          </div>
        </div>
        <div className="bg-primary/10 p-3 rounded-lg">
          <Icon className="w-6 h-6 text-primary" />
        </div>
      </div>
    </div>
  )
}
