import React, { useState } from 'react';
import { Calendar, MapPin, Plus, Edit2, Trash2, Clock, Save } from 'lucide-react';
import { BilingualInput } from '../BilingualInput';
import { WeddingEvent, WeddingVenue } from '../../types';

interface EventsVenuesSectionProps {
  weddingDate: string;
  setWeddingDate: (v: string) => void;
  events: WeddingEvent[];
  venues: WeddingVenue[];
  onSaveWeddingDate: () => Promise<void>;
  onSaveEvent: (eventData: any) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  onSaveVenue: (venueData: Partial<WeddingVenue>) => Promise<void>;
  onDeleteVenue: (venueId: string) => Promise<void>;
  onDirty: () => void;
  isSaving: boolean;
}

export const EventsVenuesSection: React.FC<EventsVenuesSectionProps> = ({
  weddingDate,
  setWeddingDate,
  events,
  venues,
  onSaveWeddingDate,
  onSaveEvent,
  onDeleteEvent,
  onSaveVenue,
  onDeleteVenue,
  onDirty,
  isSaving,
}) => {
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [evTitleEn, setEvTitleEn] = useState('');
  const [evTitleMl, setEvTitleMl] = useState('');
  const [evType, setEvType] = useState('Muhurtham');
  const [evDescEn, setEvDescEn] = useState('');
  const [evDescMl, setEvDescMl] = useState('');
  const [evDate, setEvDate] = useState('');
  const [evStart, setEvStart] = useState('10:00');
  const [evEnd, setEvEnd] = useState('12:00');
  const [evDressEn, setEvDressEn] = useState('');
  const [evDressMl, setEvDressMl] = useState('');
  const [evVenueId, setEvVenueId] = useState('');

  const [editingVenue, setEditingVenue] = useState<Partial<WeddingVenue> | null>(null);
  const [vNameEn, setVNameEn] = useState('');
  const [vNameMl, setVNameMl] = useState('');
  const [vAddrEn, setVAddrEn] = useState('');
  const [vAddrMl, setVAddrMl] = useState('');
  const [vDistrict, setVDistrict] = useState('');
  const [vState, setVState] = useState('Kerala');
  const [vPincode, setVPincode] = useState('');
  const [vMapsUrl, setVMapsUrl] = useState('');

  const openEventForm = (ev?: WeddingEvent) => {
    if (ev) {
      const startObj = new Date(ev.startTime);
      const endObj = ev.endTime ? new Date(ev.endTime) : null;
      setEditingEvent(ev);
      setEvTitleEn(ev.titleEn);
      setEvTitleMl(ev.titleMl || '');
      setEvType(ev.eventType || 'Ceremony');
      setEvDescEn(ev.descriptionEn || '');
      setEvDescMl(ev.descriptionMl || '');
      setEvDate(startObj.toISOString().split('T')[0]);
      setEvStart(startObj.toTimeString().slice(0, 5));
      setEvEnd(endObj ? endObj.toTimeString().slice(0, 5) : '');
      setEvDressEn(ev.dressCodeEn || '');
      setEvDressMl(ev.dressCodeMl || '');
      setEvVenueId(ev.venueId || '');
    } else {
      setEditingEvent({});
      setEvTitleEn('');
      setEvTitleMl('');
      setEvType('Muhurtham');
      setEvDescEn('');
      setEvDescMl('');
      setEvDate(weddingDate || new Date().toISOString().split('T')[0]);
      setEvStart('10:00');
      setEvEnd('12:00');
      setEvDressEn('');
      setEvDressMl('');
      setEvVenueId(venues[0]?.id || '');
    }
  };

  const submitEventForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitleEn.trim()) return;
    const d = evDate || weddingDate || new Date().toISOString().split('T')[0];
    const startIso = new Date(`${d}T${evStart || '10:00'}:00`).toISOString();
    const endIso = evEnd ? new Date(`${d}T${evEnd}:00`).toISOString() : null;

    await onSaveEvent({
      id: editingEvent?.id,
      titleEn: evTitleEn.trim(),
      titleMl: evTitleMl.trim() || null,
      eventType: evType.trim() || null,
      descriptionEn: evDescEn.trim() || null,
      descriptionMl: evDescMl.trim() || null,
      startTime: startIso,
      endTime: endIso,
      dressCodeEn: evDressEn.trim() || null,
      dressCodeMl: evDressMl.trim() || null,
      venueId: evVenueId || null,
    });
    setEditingEvent(null);
  };

  const openVenueForm = (v?: WeddingVenue) => {
    if (v) {
      setEditingVenue(v);
      setVNameEn(v.nameEn);
      setVNameMl(v.nameMl || '');
      setVAddrEn(v.addressEn);
      setVAddrMl(v.addressMl || '');
      setVDistrict(v.district || '');
      setVState(v.state || 'Kerala');
      setVPincode(v.pincode || '');
      setVMapsUrl(v.googleMapsUrl || '');
    } else {
      setEditingVenue({});
      setVNameEn('');
      setVNameMl('');
      setVAddrEn('');
      setVAddrMl('');
      setVDistrict('');
      setVState('Kerala');
      setVPincode('');
      setVMapsUrl('');
    }
  };

  const submitVenueForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vNameEn.trim() || !vAddrEn.trim()) return;
    await onSaveVenue({
      id: editingVenue?.id,
      nameEn: vNameEn.trim(),
      nameMl: vNameMl.trim() || null,
      addressEn: vAddrEn.trim(),
      addressMl: vAddrMl.trim() || null,
      district: vDistrict.trim() || null,
      state: vState.trim() || null,
      pincode: vPincode.trim() || null,
      googleMapsUrl: vMapsUrl.trim() || null,
    });
    setEditingVenue(null);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E6DFD1] pb-4">
        <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
          Events & Venues
        </h2>
        <p className="text-xs text-[#6B645A] mt-0.5">
          Set your main wedding date, manage ceremony schedules, and configure venue addresses with Google Maps links.
        </p>
      </div>

      {/* Main Wedding Date */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1 max-w-xs">
          <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#1C1A17] mb-1.5">
            Primary Wedding Date (Countdown Target)
          </label>
          <input
            type="date"
            value={weddingDate}
            onChange={(e) => {
              setWeddingDate(e.target.value);
              onDirty();
            }}
            className="w-full px-3 py-2 bg-white border border-[#E6DFD1] rounded-sm text-xs focus:outline-none focus:border-[#B89452]"
          />
        </div>
        <button
          type="button"
          onClick={onSaveWeddingDate}
          disabled={isSaving}
          className="px-4 py-2 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm inline-flex items-center space-x-1.5"
        >
          <Save className="w-3.5 h-3.5 text-[#B89452]" />
          <span>Save Date</span>
        </button>
      </div>

      {/* Venues */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-[#B89452]" />
            <h3 className="font-serif text-base font-semibold text-[#1C1A17]">
              Wedding Venues ({venues.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => openVenueForm()}
            className="px-3 py-1.5 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm inline-flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5 text-[#B89452]" />
            <span>Add Venue</span>
          </button>
        </div>

        {editingVenue && (
          <form
            onSubmit={submitVenueForm}
            className="bg-white border border-[#E6DFD1] rounded-sm p-4 space-y-4"
          >
            <BilingualInput
              label="Venue Name"
              required
              englishValue={vNameEn}
              malayalamValue={vNameMl}
              onEnglishChange={setVNameEn}
              onMalayalamChange={setVNameMl}
              englishPlaceholder="e.g. Guruvayur Temple / Heritage Auditorium"
            />
            <BilingualInput
              label="Street Address"
              required
              englishValue={vAddrEn}
              malayalamValue={vAddrMl}
              onEnglishChange={setVAddrEn}
              onMalayalamChange={setVAddrMl}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={vDistrict}
                onChange={(e) => setVDistrict(e.target.value)}
                placeholder="District (e.g. Thrissur)"
                className="px-3 py-2 border border-[#E6DFD1] rounded-sm text-xs"
              />
              <input
                type="text"
                value={vState}
                onChange={(e) => setVState(e.target.value)}
                placeholder="State"
                className="px-3 py-2 border border-[#E6DFD1] rounded-sm text-xs"
              />
              <input
                type="text"
                value={vPincode}
                onChange={(e) => setVPincode(e.target.value)}
                placeholder="Pincode"
                className="px-3 py-2 border border-[#E6DFD1] rounded-sm text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                Google Maps Link
              </label>
              <input
                type="url"
                value={vMapsUrl}
                onChange={(e) => setVMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-3 py-2 border border-[#E6DFD1] rounded-sm text-xs font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingVenue(null)}
                className="px-3 py-1.5 border border-[#E6DFD1] text-xs rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 bg-[#B89452] text-white text-xs font-semibold rounded-sm"
              >
                {editingVenue.id ? 'Update Venue' : 'Add Venue'}
              </button>
            </div>
          </form>
        )}

        {venues.length === 0 ? (
          <p className="text-xs text-[#6B645A] italic">
            No venues added yet. Add a venue so guests get full directions and Google Maps links.
          </p>
        ) : (
          <div className="space-y-2.5">
            {venues.map((v) => (
              <div
                key={v.id}
                className="p-4 bg-white border border-[#E6DFD1] rounded-sm flex items-start justify-between gap-3"
              >
                <div>
                  <h4 className="font-semibold text-sm text-[#1C1A17]">{v.nameEn}</h4>
                  <p className="text-xs text-[#6B645A] mt-0.5">
                    {v.addressEn}
                    {v.district ? `, ${v.district}` : ''}
                    {v.pincode ? ` - ${v.pincode}` : ''}
                  </p>
                  {v.googleMapsUrl && (
                    <a
                      href={v.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-[11px] text-[#B89452] underline mt-1 font-mono"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Google Maps Link</span>
                    </a>
                  )}
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => openVenueForm(v)}
                    className="p-1.5 text-[#6B645A] hover:text-[#1C1A17]"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteVenue(v.id)}
                    className="p-1.5 text-[#6B645A] hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ceremonial Events */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-[#B89452]" />
            <h3 className="font-serif text-base font-semibold text-[#1C1A17]">
              Ceremonies & Schedule ({events.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => openEventForm()}
            className="px-3 py-1.5 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm inline-flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5 text-[#B89452]" />
            <span>Add Event</span>
          </button>
        </div>

        {editingEvent && (
          <form
            onSubmit={submitEventForm}
            className="bg-white border border-[#E6DFD1] rounded-sm p-4 space-y-4"
          >
            <BilingualInput
              label="Event Title"
              required
              englishValue={evTitleEn}
              malayalamValue={evTitleMl}
              onEnglishChange={setEvTitleEn}
              onMalayalamChange={setEvTitleMl}
              englishPlaceholder="e.g. Muhurtham & Wedding Ceremony"
            />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] uppercase font-semibold mb-1">Type</label>
                <input
                  type="text"
                  value={evType}
                  onChange={(e) => setEvType(e.target.value)}
                  className="w-full px-2.5 py-2 border border-[#E6DFD1] rounded-sm text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold mb-1">Date</label>
                <input
                  type="date"
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="w-full px-2.5 py-2 border border-[#E6DFD1] rounded-sm text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold mb-1">Start</label>
                <input
                  type="time"
                  value={evStart}
                  onChange={(e) => setEvStart(e.target.value)}
                  className="w-full px-2.5 py-2 border border-[#E6DFD1] rounded-sm text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold mb-1">End</label>
                <input
                  type="time"
                  value={evEnd}
                  onChange={(e) => setEvEnd(e.target.value)}
                  className="w-full px-2.5 py-2 border border-[#E6DFD1] rounded-sm text-xs"
                />
              </div>
            </div>

            {venues.length > 0 && (
              <div>
                <label className="block text-[11px] uppercase font-semibold mb-1">Venue</label>
                <select
                  value={evVenueId}
                  onChange={(e) => setEvVenueId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E6DFD1] rounded-sm text-xs bg-white"
                >
                  <option value="">Select venue (optional)</option>
                  {venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <BilingualInput
              label="Event Description"
              isTextarea
              englishValue={evDescEn}
              malayalamValue={evDescMl}
              onEnglishChange={setEvDescEn}
              onMalayalamChange={setEvDescMl}
            />
            <BilingualInput
              label="Dress Code (Optional)"
              englishValue={evDressEn}
              malayalamValue={evDressMl}
              onEnglishChange={setEvDressEn}
              onMalayalamChange={setEvDressMl}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="px-3 py-1.5 border border-[#E6DFD1] text-xs rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 bg-[#B89452] text-white text-xs font-semibold rounded-sm"
              >
                {editingEvent.id ? 'Update Event' : 'Add Event'}
              </button>
            </div>
          </form>
        )}

        {events.length === 0 ? (
          <p className="text-xs text-[#6B645A] italic">
            No ceremonies added yet. Add Muhurtham, Reception, or Haldi events.
          </p>
        ) : (
          <div className="space-y-2.5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 bg-white border border-[#E6DFD1] rounded-sm flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-[#B89452] font-semibold">
                    {ev.eventType || 'Ceremony'}
                  </span>
                  <h4 className="font-semibold text-sm text-[#1C1A17]">{ev.titleEn}</h4>
                  <p className="text-xs text-[#6B645A] flex items-center space-x-1.5 mt-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(ev.startTime).toLocaleString()}</span>
                  </p>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => openEventForm(ev)}
                    className="p-1.5 text-[#6B645A] hover:text-[#1C1A17]"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-1.5 text-[#6B645A] hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
