"use client";

import { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  Send,
  User,
  Bot,
  Clock,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw,
  Trash2,
  Settings,
  Plus,
  Edit,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface Conversation {
  id: number;
  sessionId: string;
  visitorName: string | null;
  visitorEmail: string | null;
  status: string;
  lastMessage: string | null;
  lastActivity: string;
  createdAt: string;
  unreadCount: number;
  _count: { messages: number };
}

interface Message {
  id: number;
  conversationId: number;
  senderType: string;
  senderName: string | null;
  content: string;
  isRead: boolean;
  createdAt: string;
}

interface AutoResponse {
  id: number;
  trigger: string;
  response: string;
  category: string | null;
  isActive: boolean;
  priority: number;
}

export default function AdminChatPage() {
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // States
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [autoResponses, setAutoResponses] = useState<AutoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-response modal
  const [showAutoResponseModal, setShowAutoResponseModal] = useState(false);
  const [editingAutoResponse, setEditingAutoResponse] = useState<AutoResponse | null>(null);
  const [autoResponseForm, setAutoResponseForm] = useState({
    trigger: "",
    response: "",
    category: "",
    priority: 0,
  });

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const res = await fetch(`/api/chat?status=${statusFilter}`);
      const data = await res.json();
      if (data.success) {
        setConversations(data.data);
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages for selected conversation
  const fetchMessages = async (conversationId: number) => {
    try {
      const res = await fetch(`/api/chat?conversationId=${conversationId}`);
      const data = await res.json();
      if (data.success) {
        setMessages(data.data);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // Fetch auto-responses
  const fetchAutoResponses = async () => {
    try {
      const res = await fetch("/api/chat/auto-responses");
      const data = await res.json();
      if (data.success) {
        setAutoResponses(data.data);
      }
    } catch (error) {
      console.error("Error fetching auto-responses:", error);
    }
  };

  useEffect(() => {
    fetchConversations();
    fetchAutoResponses();
  }, [statusFilter]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id);
      // Mark as read
      fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: selectedConversation.id,
          markAsRead: true,
        }),
      });
    }
  }, [selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Polling for new messages
  useEffect(() => {
    const interval = setInterval(() => {
      fetchConversations();
      if (selectedConversation) {
        fetchMessages(selectedConversation.id);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedConversation, statusFilter]);

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: selectedConversation.id,
          content: newMessage,
          senderType: "agent",
          senderName: "Support Agent",
        }),
      });

      if (res.ok) {
        setNewMessage("");
        fetchMessages(selectedConversation.id);
        fetchConversations();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  // Update conversation status
  const handleUpdateStatus = async (conversationId: number, status: string) => {
    try {
      await fetch("/api/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, status }),
      });
      fetchConversations();
      toast({ title: "Status updated" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  // Delete conversation
  const handleDeleteConversation = async (conversationId: number) => {
    if (!confirm("Are you sure you want to delete this conversation?")) return;

    try {
      await fetch(`/api/chat?conversationId=${conversationId}`, {
        method: "DELETE",
      });
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      if (selectedConversation?.id === conversationId) {
        setSelectedConversation(null);
        setMessages([]);
      }
      toast({ title: "Conversation deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    }
  };

  // Auto-response handlers
  const handleSaveAutoResponse = async () => {
    try {
      const method = editingAutoResponse ? "PATCH" : "POST";
      const body = editingAutoResponse
        ? { id: editingAutoResponse.id, ...autoResponseForm }
        : autoResponseForm;

      const res = await fetch("/api/chat/auto-responses", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast({ title: editingAutoResponse ? "Updated" : "Created" });
        setShowAutoResponseModal(false);
        setEditingAutoResponse(null);
        setAutoResponseForm({ trigger: "", response: "", category: "", priority: 0 });
        fetchAutoResponses();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save auto-response",
        variant: "destructive",
      });
    }
  };

  const handleToggleAutoResponse = async (ar: AutoResponse) => {
    try {
      await fetch("/api/chat/auto-responses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: ar.id, isActive: !ar.isActive }),
      });
      fetchAutoResponses();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to toggle auto-response",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAutoResponse = async (id: number) => {
    if (!confirm("Delete this auto-response?")) return;

    try {
      await fetch(`/api/chat/auto-responses?id=${id}`, { method: "DELETE" });
      fetchAutoResponses();
      toast({ title: "Deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete",
        variant: "destructive",
      });
    }
  };

  // Format time
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "closed":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Filter conversations
  const filteredConversations = conversations.filter((c) => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        c.visitorName?.toLowerCase().includes(search) ||
        c.visitorEmail?.toLowerCase().includes(search) ||
        c.lastMessage?.toLowerCase().includes(search) ||
        c.sessionId.toLowerCase().includes(search)
      );
    }
    return true;
  });

  // Stats
  const stats = {
    total: conversations.length,
    active: conversations.filter((c) => c.status === "active").length,
    unread: conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    closed: conversations.filter((c) => c.status === "closed").length,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chat Support</h1>
          <p className="text-gray-500">Manage customer conversations</p>
        </div>
        <Button onClick={fetchConversations} variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-gray-500">Total Chats</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.active}</p>
                <p className="text-xs text-gray-500">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <MessageCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.unread}</p>
                <p className="text-xs text-gray-500">Unread</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <XCircle className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.closed}</p>
                <p className="text-xs text-gray-500">Closed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="conversations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="conversations">Conversations</TabsTrigger>
          <TabsTrigger value="auto-responses">Auto-Responses</TabsTrigger>
        </TabsList>

        <TabsContent value="conversations" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
              aria-label="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {/* Chat Interface */}
          <div className="grid grid-cols-3 gap-4 h-[600px]">
            {/* Conversations List */}
            <div className="col-span-1 border rounded-lg overflow-hidden">
              <div className="bg-gray-50 p-3 border-b">
                <h3 className="font-semibold text-gray-700">Conversations</h3>
              </div>
              <div className="overflow-y-auto h-[calc(600px-52px)]">
                {loading ? (
                  <div className="p-4 text-center text-gray-500">Loading...</div>
                ) : filteredConversations.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    No conversations found
                  </div>
                ) : (
                  filteredConversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv)}
                      className={`p-3 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation?.id === conv.id ? "bg-cambodia-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 truncate">
                              {conv.visitorName || `Visitor ${conv.sessionId.slice(0, 8)}`}
                            </span>
                            {conv.unreadCount > 0 && (
                              <Badge className="bg-red-500 text-white text-xs">
                                {conv.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 truncate">
                            {conv.lastMessage || "No messages yet"}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <Badge className={`text-xs ${getStatusColor(conv.status)}`}>
                            {conv.status}
                          </Badge>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatTime(conv.lastActivity)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="col-span-2 border rounded-lg flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {selectedConversation.visitorName ||
                          `Visitor ${selectedConversation.sessionId.slice(0, 8)}`}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {selectedConversation.visitorEmail || selectedConversation.sessionId}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedConversation.status}
                        onChange={(e) =>
                          handleUpdateStatus(selectedConversation.id, e.target.value)
                        }
                        className="text-sm border rounded px-2 py-1"
                        aria-label="Change status"
                      >
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="closed">Closed</option>
                      </select>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteConversation(selectedConversation.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.senderType === "agent" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg px-4 py-2 ${
                            msg.senderType === "agent"
                              ? "bg-cambodia-600 text-white"
                              : msg.senderType === "system"
                              ? "bg-gray-100 text-gray-700 border border-gray-200"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            {msg.senderType === "user" && <User className="w-3 h-3" />}
                            {msg.senderType === "agent" && <User className="w-3 h-3" />}
                            {msg.senderType === "system" && <Bot className="w-3 h-3" />}
                            <span className="text-xs font-medium">
                              {msg.senderName || (msg.senderType === "user" ? "Visitor" : "Agent")}
                            </span>
                          </div>
                          <p className="text-sm">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              msg.senderType === "agent" ? "text-white/70" : "text-gray-400"
                            }`}
                          >
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-3 border-t">
                    <div className="flex gap-2">
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your reply..."
                        onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                        disabled={sending}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || sending}
                        className="bg-cambodia-600 hover:bg-cambodia-700"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>Select a conversation to view messages</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="auto-responses" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Auto-Responses</h3>
              <p className="text-sm text-gray-500">
                Automated replies based on keywords
              </p>
            </div>
            <Button
              onClick={() => {
                setEditingAutoResponse(null);
                setAutoResponseForm({ trigger: "", response: "", category: "", priority: 0 });
                setShowAutoResponseModal(true);
              }}
              className="gap-2 bg-cambodia-600 hover:bg-cambodia-700"
            >
              <Plus className="w-4 h-4" />
              Add Auto-Response
            </Button>
          </div>

          <div className="grid gap-4">
            {autoResponses.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-gray-500">
                  <Bot className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                  <p>No auto-responses configured</p>
                  <p className="text-sm">Add one to automate common replies</p>
                </CardContent>
              </Card>
            ) : (
              autoResponses.map((ar) => (
                <Card key={ar.id} className={!ar.isActive ? "opacity-60" : ""}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline">Trigger: "{ar.trigger}"</Badge>
                          {ar.category && (
                            <Badge variant="secondary">{ar.category}</Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            Priority: {ar.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{ar.response}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleAutoResponse(ar)}
                          title={ar.isActive ? "Disable" : "Enable"}
                        >
                          {ar.isActive ? (
                            <ToggleRight className="w-5 h-5 text-green-600" />
                          ) : (
                            <ToggleLeft className="w-5 h-5 text-gray-400" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditingAutoResponse(ar);
                            setAutoResponseForm({
                              trigger: ar.trigger,
                              response: ar.response,
                              category: ar.category || "",
                              priority: ar.priority,
                            });
                            setShowAutoResponseModal(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteAutoResponse(ar.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Auto-Response Modal */}
      <Dialog open={showAutoResponseModal} onOpenChange={setShowAutoResponseModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAutoResponse ? "Edit Auto-Response" : "Add Auto-Response"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Trigger Keyword *</Label>
              <Input
                value={autoResponseForm.trigger}
                onChange={(e) =>
                  setAutoResponseForm((p) => ({ ...p, trigger: e.target.value }))
                }
                placeholder="e.g., book, refund, price"
              />
              <p className="text-xs text-gray-500">
                When a user message contains this keyword, the response will be sent
              </p>
            </div>
            <div className="space-y-2">
              <Label>Response *</Label>
              <Textarea
                value={autoResponseForm.response}
                onChange={(e) =>
                  setAutoResponseForm((p) => ({ ...p, response: e.target.value }))
                }
                placeholder="Enter the automated response..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={autoResponseForm.category}
                  onChange={(e) =>
                    setAutoResponseForm((p) => ({ ...p, category: e.target.value }))
                  }
                  placeholder="e.g., Booking, FAQ"
                />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Input
                  type="number"
                  value={autoResponseForm.priority}
                  onChange={(e) =>
                    setAutoResponseForm((p) => ({
                      ...p,
                      priority: parseInt(e.target.value) || 0,
                    }))
                  }
                  placeholder="0"
                />
                <p className="text-xs text-gray-500">Higher = checked first</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowAutoResponseModal(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSaveAutoResponse}
                disabled={!autoResponseForm.trigger || !autoResponseForm.response}
                className="bg-cambodia-600 hover:bg-cambodia-700"
              >
                {editingAutoResponse ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
