"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { updateTechnicianProfile } from "@/lib/api/technician";
import { updateMyProfile } from "@/lib/api/users";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { roleMeta } from "@/lib/status";
import {
  profileNameSchema,
  technicianProfileSchema,
  type ProfileNameValues,
  type TechnicianProfileValues,
} from "@/lib/validations";
import { useAuthStore } from "@/store/auth-store";
import type { TechnicianProfile } from "@/types";

// Account name form (same endpoint as the customer profile).
function AccountNameForm() {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileNameValues>({
    resolver: zodResolver(profileNameSchema),
    defaultValues: { name: user?.name ?? "" },
  });

  const mutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      updateUser({ name: updated.name });
      reset({ name: updated.name });
      toast.success("Your name has been updated.");
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't update your name. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    },
  });

  function onSubmit(values: ProfileNameValues) {
    setFormError(null);
    mutation.mutate({ name: values.name });
  }

  return (
    <Card className="p-5">
      <h2 className="font-display text-2xl text-ink">Account name</h2>
      <p className="mt-1 text-sm text-muted">
        Shown on your profile and in booking conversations.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
        <Field label="Full name" htmlFor="tech-account-name" error={errors.name?.message}>
          <Input
            id="tech-account-name"
            autoComplete="name"
            invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </Field>
        {formError ? (
          <div
            role="alert"
            className="rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
          >
            {formError}
          </div>
        ) : null}
        <Button type="submit" loading={mutation.isPending}>
          Save name
        </Button>
      </form>
    </Card>
  );
}

// Public technician profile form: bio, experience, location and skills.
function TechnicianProfileForm({ profile }: { profile: TechnicianProfile | null }) {
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((state) => state.updateUser);
  const [formError, setFormError] = useState<string | null>(null);
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [skillInput, setSkillInput] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TechnicianProfileValues>({
    resolver: zodResolver(technicianProfileSchema),
    defaultValues: {
      bio: profile?.bio ?? "",
      experienceYears: profile?.experienceYears ?? 0,
      location: profile?.location ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: updateTechnicianProfile,
    onSuccess: (updated) => {
      updateUser({ technicianProfile: updated });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
      queryClient.invalidateQueries({
        queryKey: queryKeys.technician(updated.id),
      });
      toast.success("Profile saved.");
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't save your profile. Please try again.",
      );
      setFormError(message);
      toast.error(message);
    },
  });

  function addSkills() {
    const incoming = skillInput
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (incoming.length === 0) return;

    const next = [...skills];
    for (const skill of incoming) {
      if (!next.some((existing) => existing.toLowerCase() === skill.toLowerCase())) {
        next.push(skill);
      }
    }
    setSkills(next);
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setSkills((previous) => previous.filter((item) => item !== skill));
  }

  function onSubmit(values: TechnicianProfileValues) {
    setFormError(null);
    mutation.mutate({
      bio: values.bio?.trim() ?? "",
      experienceYears: values.experienceYears,
      location: values.location?.trim() ?? "",
      skills,
    });
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-ink">Public profile</h2>
          <p className="mt-1 text-sm text-muted">
            This is what customers read before they book you.
          </p>
        </div>
        {profile ? (
          <Link
            href={`/technicians/${profile.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
          >
            View public profile
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
        <Field
          label="Bio"
          htmlFor="tech-bio"
          hint="Up to 600 characters"
          error={errors.bio?.message}
        >
          <Textarea
            id="tech-bio"
            rows={5}
            placeholder="Tell customers who you are, what you're good at and how you like to work."
            invalid={Boolean(errors.bio)}
            {...register("bio")}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Experience (years)"
            htmlFor="tech-experience"
            error={errors.experienceYears?.message}
          >
            <Input
              id="tech-experience"
              type="number"
              min={0}
              max={60}
              step={1}
              inputMode="numeric"
              invalid={Boolean(errors.experienceYears)}
              {...register("experienceYears", { valueAsNumber: true })}
            />
          </Field>

          <Field
            label="Location"
            htmlFor="tech-location"
            hint="City or area"
            error={errors.location?.message}
          >
            <Input
              id="tech-location"
              placeholder="e.g. Mirpur, Dhaka"
              invalid={Boolean(errors.location)}
              {...register("location")}
            />
          </Field>
        </div>

        <div>
          <div className="mb-1.5 text-sm font-medium text-ink">Skills</div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <label htmlFor="tech-skill-input" className="sr-only">
                Add a skill
              </label>
              <Input
                id="tech-skill-input"
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addSkills();
                  }
                }}
                placeholder="e.g. Wiring, fan repair (press Enter to add)"
              />
            </div>
            <Button
              variant="secondary"
              onClick={addSkills}
              disabled={!skillInput.trim()}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add skill
            </Button>
          </div>

          {skills.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill} className="gap-1.5 py-1">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded text-accent/70 transition-colors hover:text-danger"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </Badge>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-muted">
              No skills added yet. Skills appear as small tags on your profile.
            </p>
          )}
        </div>

        {formError ? (
          <div
            role="alert"
            className="rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
          >
            {formError}
          </div>
        ) : null}

        <Button type="submit" loading={mutation.isPending}>
          Save profile
        </Button>
      </form>
    </Card>
  );
}

export default function TechnicianProfilePage() {
  const user = useAuthStore((state) => state.user);

  if (!user) return null;

  const profile = user.technicianProfile;

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Your account details and the public profile customers see."
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{user.name}</p>
                <p className="truncate text-sm text-muted">{user.email}</p>
                <Badge className={`mt-2 ${roleMeta[user.role].className}`}>
                  {roleMeta[user.role].label}
                </Badge>
              </div>
            </div>
            <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Member since</dt>
                <dd className="text-ink">{formatDate(user.createdAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Account status</dt>
                <dd className="text-ink">
                  {user.activeStatus === "ACTIVE" ? "Active" : "Blocked"}
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-lg border border-line bg-[#fbfaf7] px-3 py-2.5 text-xs leading-relaxed text-muted">
              Profile photo uploads aren&apos;t supported by the current API, so
              your initials are shown instead.
            </p>
          </Card>

          <AccountNameForm />
        </div>

        <TechnicianProfileForm key={profile?.id ?? "empty"} profile={profile} />
      </div>
    </div>
  );
}
