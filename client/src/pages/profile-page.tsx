import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, UpdateProfile } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plus, X, User, Heart, Pill, AlertTriangle, Scan, Save, ChevronLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import BottomNav from "@/components/bottom-nav";
import { Link } from "wouter";

function TagInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (val: string[]) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState("");

  const addItem = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setInput("");
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="h-11 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={addItem}
          className="h-11 w-11 rounded-xl flex-shrink-0 btn-press"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary animate-scale-in"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      age: user?.age ?? undefined,
      weight: user?.weight ?? undefined,
      allergies: user?.allergies ?? [],
      medications: user?.medications ?? [],
      medicalConditions: user?.medicalConditions ?? [],
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: UpdateProfile) => {
      const res = await apiRequest("PATCH", "/api/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Profile saved",
        description: "Your health profile has been updated.",
      });
    },
  });

  const sections = [
    {
      key: "allergies" as const,
      label: "Allergies",
      icon: AlertTriangle,
      placeholder: "e.g. Peanuts, Shellfish...",
      color: "text-amber-600 bg-amber-50",
    },
    {
      key: "medications" as const,
      label: "Current Medications",
      icon: Pill,
      placeholder: "e.g. Aspirin, Metformin...",
      color: "text-purple-600 bg-purple-50",
    },
    {
      key: "medicalConditions" as const,
      label: "Medical Conditions",
      icon: Heart,
      placeholder: "e.g. Diabetes, Hypertension...",
      color: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="page-bg safe-bottom">
      <header className="sticky top-0 z-40 glass border-b border-white/20">
        <div className="px-5 h-14 flex items-center gap-3">
          <Link href="/">
            <button className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors btn-press">
              <ChevronLeft className="h-4 w-4" />
            </button>
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
              <Scan className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">Health Profile</span>
          </div>
        </div>
      </header>

      <main className="px-5 pt-6 pb-4 animate-fade-in">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((data) => updateProfileMutation.mutate(data))}
            className="space-y-6 max-w-lg mx-auto"
          >
            <div className="bg-white/60 rounded-2xl p-5 border border-white/40 shadow-sm animate-slide-up">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <User className="h-4 w-4" />
                </div>
                <h2 className="font-semibold">Basic Information</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Age</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Years"
                          className="h-11 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Weight (kg)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="kg"
                          className="h-11 rounded-xl border-muted/60 bg-white/80 focus:bg-white transition-colors"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {sections.map(({ key, label, icon: Icon, placeholder, color }, i) => (
              <div
                key={key}
                className={`bg-white/60 rounded-2xl p-5 border border-white/40 shadow-sm animate-slide-up animate-stagger-${i + 2}`}
              >
                <div className="flex items-center gap-2.5 mb-4">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-semibold">{label}</h2>
                </div>
                <FormField
                  control={form.control}
                  name={key}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <TagInput
                          value={field.value || []}
                          onChange={field.onChange}
                          placeholder={placeholder}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}

            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-sm font-semibold gradient-primary hover:opacity-90 transition-opacity shadow-lg shadow-primary/20 btn-press"
              disabled={updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="h-4 w-4" />
                  Save Profile
                </span>
              )}
            </Button>
          </form>
        </Form>
      </main>

      <BottomNav />
    </div>
  );
}
