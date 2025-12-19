import { useState, useEffect } from "react";
import { useAuth, API } from "../App";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { 
  BookOpen, 
  Plus, 
  Lock, 
  Crown, 
  CheckCircle, 
  Send, 
  Trash2,
  Search,
  Calendar
} from "lucide-react";

const PYQsPage = () => {
  const { user, token } = useAuth();
  const [pyqs, setPyqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [solutionDialog, setSolutionDialog] = useState({ open: false, pyqId: null });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    year: new Date().getFullYear(),
    question_url: "",
    question_text: "",
  });
  const [solutionContent, setSolutionContent] = useState("");

  const fetchPyqs = async () => {
    try {
      const res = await axios.get(`${API}/pyqs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPyqs(res.data);
    } catch (err) {
      toast.error("Failed to fetch PYQs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPyqs();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/pyqs`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("PYQ created successfully");
      setDialogOpen(false);
      setFormData({ title: "", subject: "", year: new Date().getFullYear(), question_url: "", question_text: "" });
      fetchPyqs();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create PYQ");
    }
  };

  const handleAddSolution = async (e) => {
    e.preventDefault();
    if (!solutionContent.trim()) {
      toast.error("Solution cannot be empty");
      return;
    }
    try {
      await axios.post(`${API}/pyqs/${solutionDialog.pyqId}/solutions`, 
        { content: solutionContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Solution submitted for verification");
      setSolutionDialog({ open: false, pyqId: null });
      setSolutionContent("");
      fetchPyqs();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to submit solution");
    }
  };

  const handleVerifySolution = async (pyqId, solutionId) => {
    try {
      await axios.put(`${API}/pyqs/${pyqId}/solutions/${solutionId}/verify`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Solution verified");
      fetchPyqs();
    } catch (err) {
      toast.error("Failed to verify solution");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this PYQ?")) return;
    try {
      await axios.delete(`${API}/pyqs/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("PYQ deleted");
      fetchPyqs();
    } catch (err) {
      toast.error("Failed to delete PYQ");
    }
  };

  const years = [...new Set(pyqs.map(p => p.year))].sort((a, b) => b - a);
  
  const filteredPyqs = pyqs.filter(pyq => {
    const matchesSearch = pyq.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pyq.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesYear = selectedYear === "all" || pyq.year.toString() === selectedYear;
    return matchesSearch && matchesYear;
  });

  return (
    <div className="space-y-6 animate-fade-in" data-testid="pyqs-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Previous Year Questions</h1>
          <p className="text-muted-foreground">Practice with past exam questions</p>
        </div>
        
        {user?.role === "admin" && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1FC166] hover:bg-[#169C50]" data-testid="add-pyq-btn">
                <Plus className="w-4 h-4 mr-2" />
                Add PYQ
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New PYQ</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    data-testid="pyq-title-input"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Mid Sem 2023 - Question 5"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Input
                      data-testid="pyq-subject-input"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Input
                      data-testid="pyq-year-input"
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Question Text</Label>
                  <Textarea
                    data-testid="pyq-question-input"
                    value={formData.question_text}
                    onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                    rows={4}
                    placeholder="Write the question here..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Question URL (optional)</Label>
                  <Input
                    data-testid="pyq-url-input"
                    value={formData.question_url}
                    onChange={(e) => setFormData({ ...formData, question_url: e.target.value })}
                    placeholder="Link to question paper"
                  />
                </div>
                <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-pyq">
                  Create PYQ
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Premium Notice */}
      {!user?.is_premium && (
        <Card className="border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <Crown className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Solutions are locked for free users</p>
              <p className="text-sm text-muted-foreground">Upgrade to premium to view all solutions</p>
            </div>
            <Button className="premium-badge text-white border-0" data-testid="upgrade-pyq">
              Upgrade
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="search-pyqs"
            placeholder="Search PYQs..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={selectedYear === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedYear("all")}
            className={selectedYear === "all" ? "bg-[#1FC166]" : ""}
          >
            All Years
          </Button>
          {years.map(year => (
            <Button
              key={year}
              variant={selectedYear === year.toString() ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedYear(year.toString())}
              className={selectedYear === year.toString() ? "bg-[#1FC166]" : ""}
            >
              {year}
            </Button>
          ))}
        </div>
      </div>

      {/* PYQs List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-muted rounded w-3/4 mb-4" />
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPyqs.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No PYQs found</h3>
            <p className="text-muted-foreground">
              {user?.role === "admin" 
                ? "Start by adding your first PYQ"
                : "Check back later for past questions"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4 stagger-children">
          {filteredPyqs.map(pyq => (
            <Card key={pyq.id} className="card-hover" data-testid={`pyq-card-${pyq.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-purple-500" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{pyq.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary">{pyq.subject}</Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {pyq.year}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  {user?.role === "admin" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => handleDelete(pyq.id)}
                      data-testid={`delete-pyq-${pyq.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {pyq.question_text && (
                  <div className="p-4 bg-muted rounded-xl">
                    <p className="text-sm whitespace-pre-wrap">{pyq.question_text}</p>
                  </div>
                )}

                {/* Solutions Section */}
                <div className="relative">
                  {!user?.is_premium && pyq.solutions?.length > 0 && (
                    <div className="premium-lock-overlay rounded-xl">
                      <Lock className="w-8 h-8 text-white" />
                      <p className="text-white font-medium">Premium Only</p>
                      <Button size="sm" className="premium-badge text-white">
                        <Crown className="w-4 h-4 mr-2" />
                        Unlock
                      </Button>
                    </div>
                  )}
                  
                  <Accordion type="single" collapsible className={!user?.is_premium && pyq.solutions?.length > 0 ? "locked-content" : ""}>
                    <AccordionItem value="solutions" className="border-0">
                      <AccordionTrigger className="hover:no-underline py-2">
                        <span className="flex items-center gap-2">
                          Solutions ({pyq.solutions?.length || 0})
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ScrollArea className="max-h-[300px]">
                          <div className="space-y-3">
                            {pyq.solutions?.map(solution => (
                              <div key={solution.id} className="p-4 bg-muted/50 rounded-xl">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">{solution.submitted_by_name}</span>
                                    {solution.verified && (
                                      <Badge className="bg-[#1FC166]">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Verified
                                      </Badge>
                                    )}
                                  </div>
                                  {user?.role === "admin" && !solution.verified && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleVerifySolution(pyq.id, solution.id)}
                                      data-testid={`verify-solution-${solution.id}`}
                                    >
                                      Verify
                                    </Button>
                                  )}
                                </div>
                                <p className="text-sm whitespace-pre-wrap">{solution.content}</p>
                              </div>
                            ))}
                            {(!pyq.solutions || pyq.solutions.length === 0) && (
                              <p className="text-muted-foreground text-center py-4">No solutions yet</p>
                            )}
                          </div>
                        </ScrollArea>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>

                {/* Add Solution Button */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setSolutionDialog({ open: true, pyqId: pyq.id })}
                  data-testid={`add-solution-${pyq.id}`}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Add Solution
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Solution Dialog */}
      <Dialog open={solutionDialog.open} onOpenChange={(open) => setSolutionDialog({ ...solutionDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Solution</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSolution} className="space-y-4">
            <div className="space-y-2">
              <Label>Your Solution</Label>
              <Textarea
                data-testid="solution-content-input"
                value={solutionContent}
                onChange={(e) => setSolutionContent(e.target.value)}
                rows={6}
                placeholder="Write your solution here..."
                required
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Your solution will be submitted for admin verification before being visible to others.
            </p>
            <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-solution">
              Submit Solution
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PYQsPage;
