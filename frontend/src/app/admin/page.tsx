"use client";

import { useState } from "react";
import { InventoryTable } from "@/components/admin/inventory-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Package, Users, DollarSign, Activity, Loader2 } from "lucide-react";

export default function AdminPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "",
    material: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
        alert("Please select an image");
        return;
    }

    setLoading(true);
    const data = new FormData();
    data.append("name", formData.name);
    data.append("price", formData.price);
    data.append("category", formData.category);
    data.append("material", formData.material);
    data.append("image", imageFile);

    try {
      const response = await fetch("/api/inventory", {
        method: "POST",
        body: data,
      });
      
      if (response.ok) {
        alert("Item added successfully!");
        setIsOpen(false);
        setFormData({ name: "", price: "", category: "", material: "" });
        setImageFile(null);
        // In a real app, you would refresh the table data here
      } else {
        const error = await response.json();
        alert(`Error: ${error.error || "Failed to add item"}`);
      }
    } catch (error) {
      console.error("Error adding item:", error);
      alert("Failed to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-24 pb-12 px-4 md:px-8 bg-background">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Manage your jewelry inventory and track performance.</p>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Add New Item
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Jewelry Item</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input name="name" value={formData.name} onChange={handleInputChange} required placeholder="e.g. Royal Emerald Necklace" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Price ($)</label>
                      <Input name="price" type="number" value={formData.price} onChange={handleInputChange} required placeholder="12500" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Category</label>
                      <Input name="category" value={formData.category} onChange={handleInputChange} required placeholder="Necklace" />
                    </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Material</label>
                  <Input name="material" value={formData.material} onChange={handleInputChange} required placeholder="18K Gold, Emerald" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Image</label>
                  <Input type="file" accept="image/*" onChange={handleImageChange} required className="cursor-pointer" />
                </div>
                
                <DialogFooter>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? (
                        <>
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                           Uploading...
                        </>
                    ) : (
                        "Add Item"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: "Total Revenue", value: "$45,231.89", icon: DollarSign },
            { label: "Active Listings", value: "+2350", icon: Package },
            { label: "Active Users", value: "+12,234", icon: Users },
            { label: "Active Now", value: "+573", icon: Activity },
          ].map((stat) => (
            <div key={stat.label} className="p-6 rounded-xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between space-y-0 pb-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <stat.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Inventory</h2>
          <InventoryTable />
        </div>
      </div>
    </main>
  );
}
