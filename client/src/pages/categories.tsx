import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClassSchema, insertSubjectSchema, insertMediumSchema, insertChapterSchema } from "@shared/schema";
import type { Class, Subject, Medium, Chapter } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Pencil, Trash2 } from "lucide-react";

type CategoryType = "class" | "subject" | "medium" | "chapter";

const getCategoryPlural = (type: CategoryType): string => {
  const plurals: Record<CategoryType, string> = {
    class: "classes",
    subject: "subjects",
    medium: "mediums",
    chapter: "chapters",
  };
  return plurals[type];
};

export default function Categories() {
  const { toast } = useToast();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<CategoryType>("class");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }

    if (!authLoading && user?.role !== "admin") {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this page",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    }
  }, [isAuthenticated, authLoading, user, toast]);

  const { data: classes, isLoading: classesLoading } = useQuery<Class[]>({
    queryKey: ["/api/categories/classes"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: subjects, isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/categories/subjects"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: mediums, isLoading: mediumsLoading } = useQuery<Medium[]>({
    queryKey: ["/api/categories/mediums"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const { data: chapters, isLoading: chaptersLoading } = useQuery<Chapter[]>({
    queryKey: ["/api/categories/chapters"],
    enabled: isAuthenticated && user?.role === "admin",
  });

  const classForm = useForm({
    resolver: zodResolver(insertClassSchema),
    defaultValues: { name: "", displayOrder: 0 },
  });

  const subjectForm = useForm({
    resolver: zodResolver(insertSubjectSchema),
    defaultValues: { name: "", displayOrder: 0 },
  });

  const mediumForm = useForm({
    resolver: zodResolver(insertMediumSchema),
    defaultValues: { name: "", displayOrder: 0 },
  });

  const chapterForm = useForm({
    resolver: zodResolver(insertChapterSchema),
    defaultValues: { name: "", subjectId: "", displayOrder: 0 },
  });

  const getForm = () => {
    switch (activeTab) {
      case "class": return classForm;
      case "subject": return subjectForm;
      case "medium": return mediumForm;
      case "chapter": return chapterForm;
    }
  };

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const plural = getCategoryPlural(activeTab);
      if (editingItem) {
        return await apiRequest("PATCH", `/api/categories/${plural}/${editingItem.id}`, data);
      }
      return await apiRequest("POST", `/api/categories/${plural}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: editingItem ? "Category updated successfully" : "Category created successfully"
      });
      queryClient.invalidateQueries({ queryKey: [`/api/categories/${getCategoryPlural(activeTab)}`] });
      setIsDialogOpen(false);
      setEditingItem(null);
      getForm().reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: editingItem ? "Failed to update category" : "Failed to create category",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/categories/${getCategoryPlural(activeTab)}/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Category deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/categories/${getCategoryPlural(activeTab)}`] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive",
      });
    },
  });

  const handleOpenDialog = (item?: any) => {
    if (item) {
      setEditingItem(item);
      getForm().reset(item);
    } else {
      setEditingItem(null);
      getForm().reset();
    }
    setIsDialogOpen(true);
  };

  const renderTable = (data: any[] | undefined, isLoading: boolean) => {
    if (isLoading) {
      return <p className="text-center py-8 text-muted-foreground">Loading...</p>;
    }

    if (!data || data.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-muted-foreground mb-4">No categories found</p>
          <Button onClick={() => handleOpenDialog()} data-testid={`button-add-${activeTab}`}>
            <Plus className="w-4 h-4 mr-2" />
            Add {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </Button>
        </div>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            {activeTab === "chapter" && <TableHead>Subject</TableHead>}
            <TableHead>Display Order</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item: any) => (
            <TableRow key={item.id} data-testid={`row-${activeTab}-${item.id}`}>
              <TableCell className="font-medium">{item.name}</TableCell>
              {activeTab === "chapter" && (
                <TableCell>{subjects?.find(s => s.id === item.subjectId)?.name || "N/A"}</TableCell>
              )}
              <TableCell>{item.displayOrder}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenDialog(item)}
                    data-testid={`button-edit-${item.id}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteMutation.mutate(item.id)}
                    data-testid={`button-delete-${item.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  if (authLoading || user?.role !== "admin") return null;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Category Management</h1>
          <p className="text-muted-foreground">Manage classes, subjects, mediums, and chapters</p>
        </div>
        <Button onClick={() => handleOpenDialog()} data-testid="button-add-category">
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as CategoryType)}>
        <TabsList>
          <TabsTrigger value="class" data-testid="tab-classes">Classes</TabsTrigger>
          <TabsTrigger value="subject" data-testid="tab-subjects">Subjects</TabsTrigger>
          <TabsTrigger value="medium" data-testid="tab-mediums">Mediums</TabsTrigger>
          <TabsTrigger value="chapter" data-testid="tab-chapters">Chapters</TabsTrigger>
        </TabsList>

        <TabsContent value="class">
          <Card>
            <CardHeader>
              <CardTitle>Classes</CardTitle>
            </CardHeader>
            <CardContent>
              {renderTable(classes, classesLoading)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subject">
          <Card>
            <CardHeader>
              <CardTitle>Subjects</CardTitle>
            </CardHeader>
            <CardContent>
              {renderTable(subjects, subjectsLoading)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medium">
          <Card>
            <CardHeader>
              <CardTitle>Mediums</CardTitle>
            </CardHeader>
            <CardContent>
              {renderTable(mediums, mediumsLoading)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chapter">
          <Card>
            <CardHeader>
              <CardTitle>Chapters</CardTitle>
            </CardHeader>
            <CardContent>
              {renderTable(chapters, chaptersLoading)}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent data-testid="dialog-category-form">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit" : "Add"} {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </DialogTitle>
            <DialogDescription>
              {editingItem ? "Update" : "Create a new"} {activeTab} category
            </DialogDescription>
          </DialogHeader>
          <Form {...getForm()}>
            <form onSubmit={getForm().handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
              <FormField
                control={getForm().control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder={`Enter ${activeTab} name`} {...field} data-testid="input-category-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {activeTab === "chapter" && (
                <FormField
                  control={chapterForm.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-subject-chapter">
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subjects?.map((subject) => (
                            <SelectItem key={subject.id} value={subject.id}>
                              {subject.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={getForm().control}
                name="displayOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Order</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                        data-testid="input-display-order"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel-category">
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending} data-testid="button-save-category">
                  {createMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
