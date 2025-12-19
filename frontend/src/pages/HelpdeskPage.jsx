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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { HelpCircle, Plus, MessageSquare, CheckCircle, Clock, Send } from "lucide-react";

const HelpdeskPage = () => {
  const { user, token } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [replyDialog, setReplyDialog] = useState({ open: false, ticketId: null });
  const [formData, setFormData] = useState({ title: "", message: "" });
  const [replyContent, setReplyContent] = useState("");

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${API}/helpdesk`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTickets(res.data);
    } catch (err) {
      toast.error("Failed to fetch tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/helpdesk`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Ticket created successfully");
      setDialogOpen(false);
      setFormData({ title: "", message: "" });
      fetchTickets();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create ticket");
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/helpdesk/${replyDialog.ticketId}/reply?reply=${encodeURIComponent(replyContent)}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Reply sent");
      setReplyDialog({ open: false, ticketId: null });
      setReplyContent("");
      fetchTickets();
    } catch (err) {
      toast.error("Failed to send reply");
    }
  };

  const openTickets = tickets.filter(t => t.status === "open");
  const resolvedTickets = tickets.filter(t => t.status === "resolved");

  return (
    <div className="space-y-6 animate-fade-in" data-testid="helpdesk-page">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-[#1FC166] flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <span className="live-indicator absolute -top-1 -right-1 w-4 h-4 bg-[#1FC166] rounded-full" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Helpdesk</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 bg-[#1FC166] rounded-full animate-pulse" />
              Live Support Available
            </p>
          </div>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#1FC166] hover:bg-[#169C50]" data-testid="create-ticket-btn">
              <Plus className="w-4 h-4 mr-2" />
              Create Ticket
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Support Ticket</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input
                  data-testid="ticket-title-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Brief description of your issue"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  data-testid="ticket-message-input"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={5}
                  placeholder="Describe your issue in detail..."
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-ticket">
                Submit Ticket
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-3xl font-bold">{openTickets.length}</p>
              <p className="text-sm text-muted-foreground">Open Tickets</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#1FC166]/10 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-[#1FC166]" />
            </div>
            <div>
              <p className="text-3xl font-bold">{resolvedTickets.length}</p>
              <p className="text-sm text-muted-foreground">Resolved</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tickets */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-6 bg-muted rounded w-3/4 mb-4" />
                <div className="h-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No tickets yet</h3>
            <p className="text-muted-foreground">Create a ticket if you need help</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4 stagger-children">
          {tickets.map(ticket => (
            <Card key={ticket.id} className="card-hover" data-testid={`ticket-${ticket.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{ticket.title}</h3>
                      <Badge variant={ticket.status === "open" ? "secondary" : "default"} 
                             className={ticket.status === "resolved" ? "bg-[#1FC166]" : ""}>
                        {ticket.status === "open" ? (
                          <><Clock className="w-3 h-3 mr-1" /> Open</>
                        ) : (
                          <><CheckCircle className="w-3 h-3 mr-1" /> Resolved</>
                        )}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      by {ticket.user_name} • {new Date(ticket.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {user?.role === "admin" && ticket.status === "open" && (
                    <Button
                      size="sm"
                      onClick={() => setReplyDialog({ open: true, ticketId: ticket.id })}
                      data-testid={`reply-ticket-${ticket.id}`}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Reply
                    </Button>
                  )}
                </div>
                
                <div className="p-4 bg-muted/50 rounded-xl mb-4">
                  <p className="text-sm whitespace-pre-wrap">{ticket.message}</p>
                </div>

                {ticket.reply && (
                  <div className="p-4 bg-[#1FC166]/10 rounded-xl border border-[#1FC166]/20">
                    <p className="text-sm font-medium text-[#1FC166] mb-2">Admin Response:</p>
                    <p className="text-sm whitespace-pre-wrap">{ticket.reply}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Reply Dialog */}
      <Dialog open={replyDialog.open} onOpenChange={(open) => setReplyDialog({ ...replyDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to Ticket</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReply} className="space-y-4">
            <div className="space-y-2">
              <Label>Your Response</Label>
              <Textarea
                data-testid="reply-content-input"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                rows={5}
                placeholder="Type your response..."
                required
              />
            </div>
            <Button type="submit" className="w-full bg-[#1FC166] hover:bg-[#169C50]" data-testid="submit-reply">
              Send Reply
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HelpdeskPage;
