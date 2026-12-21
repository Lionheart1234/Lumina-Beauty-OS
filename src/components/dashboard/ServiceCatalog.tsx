import React, { useState } from 'react';
import { Scissors, Plus, Clock, Shield, Trash2, X, Edit3 } from 'lucide-react';
import { Service } from '../../types';

interface Props {
  businessId: string;
  defaultProviderIds?: string[];
  services: Service[];
  onAddService: (service: Service) => void;
  onUpdateService?: (service: Service) => void;
  onDeleteService: (serviceId: string) => void;
}

export const ServiceCatalog: React.FC<Props> = ({
  businessId,
  defaultProviderIds = [],
  services,
  onAddService,
  onUpdateService,
  onDeleteService
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Facial Treatments');
  const [duration, setDuration] = useState(60);
  const [buffer, setBuffer] = useState(15);
  const [price, setPrice] = useState(150);
  const [deposit, setDeposit] = useState(37.5);
  const [description, setDescription] = useState('');

  const handlePriceChange = (val: number) => {
    setPrice(val);
    setDeposit(Math.round(val * 0.25 * 100) / 100);
  };

  const handleOpenCreateModal = () => {
    setEditingService(null);
    setName('');
    setCategory(services[0]?.category || 'Facial Treatments');
    setDuration(60);
    setBuffer(15);
    setPrice(150);
    setDeposit(37.5);
    setDescription('');
    setShowAddModal(true);
  };

  const handleOpenEditModal = (srv: Service) => {
    setEditingService(srv);
    setName(srv.name);
    setCategory(srv.category);
    setDuration(srv.durationMinutes);
    setBuffer(srv.bufferMinutes);
    setPrice(srv.price);
    setDeposit(srv.depositAmount);
    setDescription(srv.description);
    setShowAddModal(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingService && onUpdateService) {
      const updatedSrv: Service = {
        ...editingService,
        name: name.trim(),
        category: category.trim() || 'General',
        durationMinutes: Number(duration) || 60,
        bufferMinutes: Number(buffer) || 0,
        price: Number(price) || 0,
        depositAmount: Number(deposit) || 0,
        description: description.trim() || 'Custom service tailored to your needs.'
      };
      onUpdateService(updatedSrv);
    } else {
      const newSrv: Service = {
        id: `srv_${Date.now()}`,
        businessId,
        name: name.trim(),
        category: category.trim() || 'General',
        durationMinutes: Number(duration) || 60,
        bufferMinutes: Number(buffer) || 0,
        price: Number(price) || 0,
        depositAmount: Number(deposit) || 0,
        description: description.trim() || 'Custom service tailored to your needs.',
        providerIds: defaultProviderIds
      };
      onAddService(newSrv);
    }

    setShowAddModal(false);
    setEditingService(null);
    setName('');
    setDescription('');
  };

  const categories = Array.from(new Set(services.map((s) => s.category)));

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#151519] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Scissors className="w-5 h-5 text-[#C9A86A]" />
            <span>Service Catalog & Buffer Times</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]">
            Define durations, cleanup buffer times, pricing, and required deposit policies.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-105"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services List Grouped by Category */}
      <div className="space-y-6">
        {categories.map((cat) => {
          const catServices = services.filter((s) => s.category === cat);
          return (
            <div key={cat} className="space-y-3">
              <h4 className="text-xs font-bold text-[#C9A86A] uppercase tracking-wider px-1">
                {cat} ({catServices.length})
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {catServices.map((service) => (
                  <div
                    key={service.id}
                    className="bg-[#151519] rounded-3xl border border-white/10 p-5 shadow-lg flex flex-col justify-between hover:border-white/30 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h5 className="font-bold text-sm text-white">{service.name}</h5>
                          <div className="flex items-center gap-2 mt-1 text-xs text-[#D8D1C5] font-mono">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-[#C9A86A]" />
                              {service.durationMinutes} min
                            </span>
                            <span>•</span>
                            <span className="text-[#C9A86A] font-semibold">+{service.bufferMinutes}m buffer</span>
                          </div>
                        </div>

                        <span className="text-base font-bold text-[#C9A86A] font-mono">
                          ${service.price}
                        </span>
                      </div>

                      <p className="text-xs text-[#D8D1C5] leading-relaxed pt-1">
                        {service.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#272522] text-xs text-[#D8D1C5]/70">
                      <span className="flex items-center gap-1 text-emerald-400 font-medium">
                        <Shield className="w-3.5 h-3.5" />
                        Deposit: ${service.depositAmount}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(service)}
                          className="text-slate-400 hover:text-[#C9A86A] p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                          title="Edit service"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteService(service.id)}
                          className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                          title="Delete service"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md rounded-3xl bg-[#151519] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button
              onClick={() => {
                setShowAddModal(false);
                setEditingService(null);
              }}
              className="absolute top-4 right-4 text-[#D8D1C5] hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              {editingService ? (
                <Edit3 className="w-5 h-5 text-[#C9A86A]" />
              ) : (
                <Plus className="w-5 h-5 text-[#C9A86A]" />
              )}
              <span>{editingService ? 'Edit Service' : 'Create New Service'}</span>
            </h3>

            <form onSubmit={handleSaveService} className="space-y-3 text-xs">
              <div>
                <label className="block text-white font-medium mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sculpting Microcurrent Facial"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-white font-medium mb-1">Category</label>
                <input
                  type="text"
                  placeholder="e.g. Facial Treatments or Hair Color"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-white font-medium mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    min="15"
                    step="5"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-1">Cleanup Buffer (mins)</label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    value={buffer}
                    onChange={(e) => setBuffer(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-white font-medium mb-1">Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => handlePriceChange(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-1">Deposit ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={deposit}
                    onChange={(e) => setDeposit(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-medium mb-1">Service Description</label>
                <textarea
                  rows={2}
                  placeholder="Outline treatment steps, benefits, and aftercare advice..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs transition-all shadow-md hover:brightness-105"
                >
                  {editingService ? 'Save Service Changes' : 'Publish Service to Booking Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
