"use client"

import { useMemo, useState } from "react"
import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type {
  WorkspaceOnboardingOptionalSectionState,
  WorkspaceOnboardingOptionalServiceConfigState,
  WorkspaceOnboardingOptionalServiceGroupState,
  WorkspaceOnboardingServiceGroupId,
} from "@/lib/gsd-workspace-store"
import { cn } from "@/lib/utils"

const SERVICE_SAVE_ERROR_COPY =
  "We could not save this service value. Check the URL or path format and try again, or continue without it."

const EMPTY_LOCAL_SERVICES_BODY =
  "Add a SearXNG base URL, Neuledge CLI path, or self-hosted Jina URL now, or continue and configure them later."

const SERVICE_GROUP_LABELS = {
  local: "Local services",
  cloud: "Cloud providers",
}

const CLOUD_BOUNDARY_COPY = "Cloud providers send requests to third-party services."

const LOCAL_SERVICE_EXAMPLES: Record<string, string> = {
  "local-model": "http://localhost:11434/v1",
  searxng: "SEARXNG_BASE_URL=http://localhost:8080",
  neuledge: "NEULEDGE_CONTEXT_BIN=/usr/local/bin/neuledge",
  "jina-base-url": "JINA_BASE_URL=http://127.0.0.1:3000",
}

const SERVICE_VALUE_LABELS = new Set(["Base URL", "CLI path", "API key"])

interface StepOptionalProps {
  sections: WorkspaceOnboardingOptionalSectionState[]
  serviceGroups?: WorkspaceOnboardingOptionalServiceGroupState[]
  onSaveServiceConfig?: (serviceId: string, value: string) => Promise<unknown>
  onBack: () => void
  onNext: () => void
}

function sortServiceGroups(
  serviceGroups: WorkspaceOnboardingOptionalServiceGroupState[] | undefined,
): WorkspaceOnboardingOptionalServiceGroupState[] {
  const order: Record<WorkspaceOnboardingServiceGroupId, number> = {
    local_services: 0,
    cloud_providers: 1,
  }
  return [...(serviceGroups ?? [])].sort((a, b) => order[a.id] - order[b.id])
}

function ServiceStatusBadge({ service }: { service: WorkspaceOnboardingOptionalServiceConfigState }) {
  const ready = service.status === "ready"
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant="outline"
          className={cn(
            "text-xs",
            ready
              ? "border-success/20 text-success"
              : "border-border/50 text-muted-foreground",
          )}
        >
          {ready ? "Ready" : "Skipped"}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        {ready ? "This service value is configured" : "This service can be configured now or later"}
      </TooltipContent>
    </Tooltip>
  )
}

function ServiceRow({
  service,
  onSave,
}: {
  service: WorkspaceOnboardingOptionalServiceConfigState
  onSave?: (serviceId: string, value: string) => Promise<unknown>
}) {
  const [value, setValue] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputId = `onboarding-service-${service.id}`
  const valueLabel = SERVICE_VALUE_LABELS.has(service.valueLabel) ? service.valueLabel : service.valueLabel
  const example = service.example ?? LOCAL_SERVICE_EXAMPLES[service.id]

  const canSave = Boolean(onSave) && value.trim().length > 0 && !saving

  async function handleSave() {
    if (!onSave || !value.trim()) return
    setSaving(true)
    setError(null)
    try {
      const result = await onSave(service.id, value)
      if (result === null) {
        throw new Error("service save failed")
      }
      setValue("")
    } catch {
      setError(SERVICE_SAVE_ERROR_COPY)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className={cn(
        "rounded-md border px-4 py-4",
        service.configured
          ? "border-success/20 bg-success/[0.03]"
          : "border-border/50 bg-card/30",
      )}
      data-testid={`onboarding-service-${service.id}`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-snug text-foreground">{service.label}</div>
            <div className="mt-1 text-xs font-semibold leading-snug text-muted-foreground">{valueLabel}</div>
          </div>
          <ServiceStatusBadge service={service} />
        </div>

        {example && (
          <code className="block rounded-md bg-muted px-2 py-1.5 font-mono text-xs leading-normal text-muted-foreground [overflow-wrap:anywhere]">
            {example}
          </code>
        )}

        <Field>
          <FieldLabel htmlFor={inputId}>{valueLabel}</FieldLabel>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id={inputId}
              value={value}
              placeholder={example ?? valueLabel}
              onChange={(event) => setValue(event.target.value)}
              aria-invalid={Boolean(error)}
              className="font-mono text-sm"
            />
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={!canSave}
              className="shrink-0 gap-2"
            >
              Save service
            </Button>
          </div>
          {service.warning && <FieldDescription>{service.warning}</FieldDescription>}
          {error && <FieldError>{error}</FieldError>}
        </Field>
      </div>
    </div>
  )
}

export function StepOptional({
  sections,
  serviceGroups,
  onSaveServiceConfig,
  onBack,
  onNext,
}: StepOptionalProps) {
  const filtered = sections.filter((s) => s.id !== "remote_questions")
  const configuredCount = filtered.filter((s) => s.configured).length
  const orderedServiceGroups = useMemo(() => sortServiceGroups(serviceGroups), [serviceGroups])
  const localGroup = orderedServiceGroups.find((group) => group.id === "local_services")
  const noLocalServicesConfigured = Boolean(localGroup) && localGroup.providers.every((service) => !service.configured)

  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center"
      >
        <h2 className="text-2xl font-semibold tracking-normal text-foreground">
          Services
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Configure local services first, then add cloud providers only when you choose them.
        </p>
      </motion.div>

      {configuredCount > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.08, duration: 0.3 }}
          className="mt-4"
        >
          <span className="text-xs text-muted-foreground">
            <span className="font-medium text-success">{configuredCount}</span>
            {" of "}
            {filtered.length} optional sections configured
          </span>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.45 }}
        className="mt-8 w-full space-y-8"
      >
        {orderedServiceGroups.map((group) => (
          <section key={group.id} className="space-y-3" data-testid={`onboarding-${group.id}`}>
            <div>
              <h3 className="text-xl font-semibold leading-tight text-foreground">
                {group.id === "local_services" ? SERVICE_GROUP_LABELS.local : SERVICE_GROUP_LABELS.cloud}
              </h3>
              {(group.boundaryCopy || group.id === "cloud_providers") && (
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  {group.boundaryCopy ?? CLOUD_BOUNDARY_COPY}
                </p>
              )}
            </div>

            {group.id === "local_services" && noLocalServicesConfigured && (
              <div className="rounded-md border border-border/50 bg-muted/30 px-4 py-3">
                <div className="text-sm font-semibold text-foreground">No local services configured</div>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">{EMPTY_LOCAL_SERVICES_BODY}</p>
              </div>
            )}

            <div className="space-y-3">
              {group.providers.map((service) =>
                group.id === "local_services" ? (
                  <ServiceRow key={service.id} service={service} onSave={onSaveServiceConfig} />
                ) : (
                  <div
                    key={service.id}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-md border border-border/40 bg-card/20 px-4 py-3"
                    data-testid={`onboarding-service-${service.id}`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-foreground">{service.label}</div>
                      <div className="mt-0.5 text-xs font-semibold text-muted-foreground">{service.valueLabel}</div>
                    </div>
                    <ServiceStatusBadge service={service} />
                  </div>
                ),
              )}
            </div>
          </section>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.18, duration: 0.3 }}
        className="mt-8 flex w-full items-center justify-between"
      >
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-muted-foreground transition-transform active:scale-[0.96]"
        >
          Back
        </Button>
        <Button
          onClick={onNext}
          className="group gap-2 transition-transform active:scale-[0.96]"
          data-testid="onboarding-optional-continue"
        >
          Continue
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Button>
      </motion.div>
    </div>
  )
}
