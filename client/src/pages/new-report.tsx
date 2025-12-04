import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useReport } from "@/lib/report-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Atom, ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  facilityName: z.string().min(1, "Facility name is required"),
  applicantName: z.string().min(1, "Applicant name is required"),
  reactorType: z.enum(["PWR", "BWR", "SMR", "Advanced", "Other"]),
  thermalPower: z.coerce.number().positive().optional().or(z.literal("")),
  docketNumber: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewReport() {
  const [, setLocation] = useLocation();
  const { createReport } = useReport();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      facilityName: "",
      applicantName: "",
      reactorType: "PWR",
      thermalPower: "",
      docketNumber: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await createReport({
        title: values.title,
        facilityName: values.facilityName,
        applicantName: values.applicantName,
        reactorType: values.reactorType,
        thermalPower: values.thermalPower ? Number(values.thermalPower) : undefined,
        docketNumber: values.docketNumber || undefined,
      });
      toast({
        title: "Report created",
        description: "Your safety analysis report has been created successfully.",
      });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create report. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <Link href="/" asChild>
        <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Atom className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-2xl">Create New Safety Analysis Report</CardTitle>
          <CardDescription>
            Enter the basic information for your nuclear facility safety analysis report.
            This information will appear on the title page and throughout the document.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Report Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Final Safety Analysis Report for XYZ Nuclear Station"
                        data-testid="input-title"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      The official title of your safety analysis report
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="facilityName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Facility Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., XYZ Nuclear Generating Station"
                        data-testid="input-facility-name"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      The name of the nuclear power plant or facility
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="applicantName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Applicant Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., XYZ Energy Corporation"
                        data-testid="input-applicant-name"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      The organization applying for the NRC license
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="reactorType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reactor Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-reactor-type">
                            <SelectValue placeholder="Select reactor type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PWR">PWR (Pressurized Water Reactor)</SelectItem>
                          <SelectItem value="BWR">BWR (Boiling Water Reactor)</SelectItem>
                          <SelectItem value="SMR">SMR (Small Modular Reactor)</SelectItem>
                          <SelectItem value="Advanced">Advanced Reactor</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="thermalPower"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thermal Power (MWt)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="e.g., 3400"
                          data-testid="input-thermal-power"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="docketNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Docket Number (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 50-123"
                        data-testid="input-docket-number"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      NRC docket number if already assigned
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3 pt-4">
                <Link href="/" asChild>
                  <Button type="button" variant="outline" data-testid="button-cancel">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" disabled={form.formState.isSubmitting} data-testid="button-create-report">
                  {form.formState.isSubmitting ? "Creating..." : "Create Report"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
