import { useState, useEffect } from "react";
import { useAuth, API } from "../App";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { ArrowLeftRight, Plus, Trash2, Clock, CheckCircle, XCircle } from "lucide-react";

const SectionSwapPage = () => {
  const { user, token } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ current_section: "", desired_section: "" });

  const fetchSwaps = async () => {
    try {
      const res = await axios.get(`${API}/section-swap`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSwaps(res.data);
    } catch (err) {
      toast.error("Failed to fetch swap requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSwaps();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/section-swap`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Swap request created");
      setDialogOpen(false);
      setFormData({ current_section: "", desired_section: "" });
      fetchSwaps();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create request");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await axios.delete(`${API}/section-swap/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Request removed");
      fetchSwaps();
    } catch (err) {
      toast.error("Failed to remove request");
    }
  };

  const mySwaps = swaps.filter(s => s.user_id === user?.id);
  const availableSwaps = swaps.filter(s => s.user_id !== user?.id);

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</Badge>;
      case "matched":
        return <Badge className="bg-[#1FC166] flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Matched</Badge>;
      case "cancelled":
        return <Badge variant="destructive" className="flex items-center gap-1"><XCircle className="w-3 h-3" /> Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" data-testid="section-swap-page">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Section Swap</h1>
          <p className="text-muted-foreground">Find students to swap sections with</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#1FC166] hover:bg-[#169C50]" data-testid="create-swap-btn">
              <Plus className="w-4 h-4 mr-2" />
              Request Swap
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Section Swap</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Your Current Section</Label>
                <Input
                  data-testid="current-section-input"
                  value={formData.current_section}
                  onChange={(e) => setFormData({ ...formData, current_section: e.target.value })}
                  placeholder="e.g., CSE-A"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Desired Section</Label>
                <Input
                  data-testid="desired-section-input"
                  value={formData.desired_section}
                  onChange={(e) => setFormData({ ...formData, desired_section: e.target.value })}
                  placeholder="e.g., CSE-B"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-swap">
                Submit Request
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* My Requests */}
      {mySwaps.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">My Requests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mySwaps.map(swap => (
              <Card key={swap.id} className="card-hover" data-testid={`my-swap-${swap.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#1FC166]/10 flex items-center justify-center">
                        <ArrowLeftRight className="w-6 h-6 text-[#1FC166]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 font-semibold">
                          <span>{swap.current_section}</span>
                          <span className="text-muted-foreground">→</span>
                          <span>{swap.desired_section}</span>
                        </div>
                        {getStatusBadge(swap.status)}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => handleDelete(swap.id)}
                      data-testid={`delete-swap-${swap.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Available Swaps */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Available Swaps</h2>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-16 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : availableSwaps.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <ArrowLeftRight className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No swap requests available</h3>
              <p className="text-muted-foreground">Check back later or create your own request</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {availableSwaps.map(swap => (
              <Card key={swap.id} className="card-hover" data-testid={`available-swap-${swap.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                      <ArrowLeftRight className="w-6 h-6 text-purple-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-semibold">
                        <span>{swap.current_section}</span>
                        <span className="text-muted-foreground">→</span>
                        <span>{swap.desired_section}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">by {swap.user_name}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Looking for someone in {swap.desired_section} who wants to swap to {swap.current_section}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SectionSwapPage;
