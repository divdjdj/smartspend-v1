'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Save, RotateCw, Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { IMarketingConfig } from '@/features/shared/model/marketing-config';

interface MarketingFormProps {
  config: IMarketingConfig;
  tabKey: keyof Omit<IMarketingConfig, '_id' | 'updatedAt' | 'createdAt'>;
  title: string;
  description: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children: (data: any, updateData: (data: any) => void) => React.ReactNode;
}

function BaseMarketingForm({ config, tabKey, title, description, children }: MarketingFormProps) {
  const [data, setData] = useState(config[tabKey]);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/website/marketing-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [tabKey]: data }),
      });
      if (!res.ok) throw new Error('Save failed');
      toast.success(`${title} config saved!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!confirm(`Are you sure you want to reset ${title} to default?`)) return;
    setResetting(true);
    try {
      const res = await fetch('/api/admin/website/marketing-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset', tab: tabKey }),
      });
      const resData = await res.json();
      if (!res.ok) throw new Error('Reset failed');
      setData(resData.config[tabKey]);
      toast.success(`${title} reset to default!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to reset');
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold font-display">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} disabled={resetting || saving}>
            {resetting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RotateCw className="h-4 w-4 mr-2" />}
            Reset to Default
          </Button>
          <Button onClick={handleSave} disabled={saving || resetting}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>
      
      <div className="space-y-4 bg-card border border-border p-6 rounded-xl shadow-sm">
        {children(data, setData)}
      </div>
    </div>
  );
}

export function GlobalContactForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="contact" title="Global Contact Information" description="Update the WhatsApp number, email, and phone used everywhere on the site.">
      {(data, setData) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>WhatsApp Number (e.g. 918770066995)</Label>
            <Input value={data.whatsappNumber} onChange={(e) => setData({ ...data, whatsappNumber: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Support Email</Label>
            <Input type="email" value={data.supportEmail} onChange={(e) => setData({ ...data, supportEmail: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Display Phone Number</Label>
            <Input value={data.phoneNumber} onChange={(e) => setData({ ...data, phoneNumber: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Office Hours</Label>
            <Input value={data.officeHours} onChange={(e) => setData({ ...data, officeHours: e.target.value })} />
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function ToolsForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="tools" title="Tools / Subscriptions Page" description="Edit the text for the /tools page. The actual subscription cards are managed in the Product Library.">
      {(data, setData) => (
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Hero Title</Label>
            <Input value={data.heroTitle} onChange={(e) => setData({ ...data, heroTitle: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Hero Subtitle (Badge)</Label>
            <Input value={data.heroSubtitle} onChange={(e) => setData({ ...data, heroSubtitle: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Request Box Description</Label>
            <Textarea value={data.requestDescription} onChange={(e) => setData({ ...data, requestDescription: e.target.value })} />
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function FooterForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="footer" title="Site Footer" description="Manage the branding text and copyright at the bottom of every page.">
      {(data, setData) => (
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label>Brand Description</Label>
            <Textarea value={data.brandDesc} onChange={(e) => setData({ ...data, brandDesc: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Copyright Text</Label>
            <Input value={data.copyright} onChange={(e) => setData({ ...data, copyright: e.target.value })} />
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function FaqForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="faq" title="FAQ Page" description="Manage Frequently Asked Questions.">
      {(data, setData) => (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Hero Title</Label>
              <Input value={data.heroTitle} onChange={(e) => setData({ ...data, heroTitle: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Hero Subtitle</Label>
              <Input value={data.heroSubtitle} onChange={(e) => setData({ ...data, heroSubtitle: e.target.value })} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">FAQ Items</Label>
              <Button size="sm" variant="outline" onClick={() => setData({ ...data, faqs: [...data.faqs, { q: 'New Question', a: 'New Answer' }] })}>
                <Plus className="h-4 w-4 mr-2" /> Add FAQ
              </Button>
            </div>
            {data.faqs.map((faq: { q: string; a: string }, i: number) => (
              <div key={i} className="flex gap-4 items-start border p-4 rounded-lg bg-background">
                <div className="flex-1 space-y-4">
                  <Input value={faq.q} onChange={(e) => {
                    const newFaqs = [...data.faqs];
                    newFaqs[i].q = e.target.value;
                    setData({ ...data, faqs: newFaqs });
                  }} placeholder="Question" className="font-semibold" />
                  <Textarea value={faq.a} onChange={(e) => {
                    const newFaqs = [...data.faqs];
                    newFaqs[i].a = e.target.value;
                    setData({ ...data, faqs: newFaqs });
                  }} placeholder="Answer" rows={3} />
                </div>
                <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => {
                  setData({ ...data, faqs: data.faqs.filter((_: unknown, index: number) => index !== i) });
                }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function PrivacyForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="privacy" title="Privacy Policy" description="Manage the Privacy Policy sections.">
      {(data, setData) => (
        <div className="space-y-6">
          <div className="space-y-2 max-w-sm">
            <Label>Last Updated Date</Label>
            <Input value={data.lastUpdated} onChange={(e) => setData({ ...data, lastUpdated: e.target.value })} />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">Sections</Label>
              <Button size="sm" variant="outline" onClick={() => setData({ ...data, sections: [...data.sections, { title: 'New Section', content: '' }] })}>
                <Plus className="h-4 w-4 mr-2" /> Add Section
              </Button>
            </div>
            {data.sections.map((sec: { title: string; content: string }, i: number) => (
              <div key={i} className="flex gap-4 items-start border p-4 rounded-lg bg-background">
                <div className="flex-1 space-y-4">
                  <Input value={sec.title} onChange={(e) => {
                    const newSecs = [...data.sections];
                    newSecs[i].title = e.target.value;
                    setData({ ...data, sections: newSecs });
                  }} placeholder="Section Title" className="font-semibold" />
                  <Textarea value={sec.content} onChange={(e) => {
                    const newSecs = [...data.sections];
                    newSecs[i].content = e.target.value;
                    setData({ ...data, sections: newSecs });
                  }} placeholder="Content (Plain text or Markdown-style newlines)" rows={5} />
                </div>
                <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => {
                  setData({ ...data, sections: data.sections.filter((_: unknown, index: number) => index !== i) });
                }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function ReferralForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="referral" title="Referral Program" description="Manage the Referral page text.">
      {(data, setData) => (
        <div className="grid gap-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hero Title</Label>
              <Input value={data.heroTitle} onChange={(e) => setData({ ...data, heroTitle: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Hero Subtitle</Label>
              <Textarea value={data.heroSubtitle} onChange={(e) => setData({ ...data, heroSubtitle: e.target.value })} rows={2} />
            </div>
          </div>
          
          <div className="border p-4 rounded-lg bg-background space-y-4">
            <Label className="text-base text-primary">Cash Reward Card</Label>
            <Input value={data.cashReward.title} onChange={(e) => setData({ ...data, cashReward: { ...data.cashReward, title: e.target.value } })} />
            <Input value={data.cashReward.aboveAmountText} onChange={(e) => setData({ ...data, cashReward: { ...data.cashReward, aboveAmountText: e.target.value } })} />
            <Input value={data.cashReward.belowAmountText} onChange={(e) => setData({ ...data, cashReward: { ...data.cashReward, belowAmountText: e.target.value } })} />
          </div>

          <div className="border p-4 rounded-lg bg-background space-y-4">
            <Label className="text-base text-primary">Subscription Reward Card</Label>
            <Input value={data.subscriptionReward.title} onChange={(e) => setData({ ...data, subscriptionReward: { ...data.subscriptionReward, title: e.target.value } })} />
            <Input value={data.subscriptionReward.desc1} onChange={(e) => setData({ ...data, subscriptionReward: { ...data.subscriptionReward, desc1: e.target.value } })} />
            <Input value={data.subscriptionReward.desc2} onChange={(e) => setData({ ...data, subscriptionReward: { ...data.subscriptionReward, desc2: e.target.value } })} />
          </div>

          <div className="border p-4 rounded-lg bg-background space-y-4">
            <Label className="text-base text-primary">Bonus & Tracking (Bottom Sections)</Label>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Input value={data.bonusTitle} onChange={(e) => setData({ ...data, bonusTitle: e.target.value })} placeholder="Bonus Title" />
                <Textarea value={data.bonusDesc} onChange={(e) => setData({ ...data, bonusDesc: e.target.value })} placeholder="Bonus Description" rows={3} />
              </div>
              <div className="space-y-2">
                <Input value={data.trackingTitle} onChange={(e) => setData({ ...data, trackingTitle: e.target.value })} placeholder="Tracking Title" />
                <Textarea value={data.trackingDesc} onChange={(e) => setData({ ...data, trackingDesc: e.target.value })} placeholder="Tracking Description" rows={3} />
              </div>
            </div>
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function AboutForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="about" title="About Us Page" description="Manage the story and stats on the About page.">
      {(data, setData) => (
        <div className="space-y-6">
          <div className="space-y-2 max-w-sm">
            <Label>Hero Title</Label>
            <Input value={data.heroTitle} onChange={(e) => setData({ ...data, heroTitle: e.target.value })} />
          </div>
          
          <div className="space-y-2">
            <Label>Story Content (Markdown supported for paragraphs/bold)</Label>
            <Textarea value={data.content} onChange={(e) => setData({ ...data, content: e.target.value })} rows={10} />
          </div>

          <div className="space-y-4">
            <Label className="text-base">Stats Grid</Label>
            <div className="grid sm:grid-cols-2 gap-4">
              {data.stats.map((stat: { label: string; value: string }, i: number) => (
                <div key={i} className="flex gap-2 items-center border p-3 rounded-lg bg-background">
                  <div className="flex-1 space-y-2">
                    <Input value={stat.label} onChange={(e) => {
                      const newStats = [...data.stats];
                      newStats[i].label = e.target.value;
                      setData({ ...data, stats: newStats });
                    }} placeholder="Label (e.g. Subscriptions)" />
                    <Input value={stat.value} onChange={(e) => {
                      const newStats = [...data.stats];
                      newStats[i].value = e.target.value;
                      setData({ ...data, stats: newStats });
                    }} placeholder="Value (e.g. 80+)" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function HowPricesAreLowerForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="howPricesAreLower" title="How Prices Are Lower" description="Manage the How It Works and Pricing sections.">
      {(data, setData) => (
        <div className="space-y-8">
          <div className="border p-4 rounded-lg bg-background space-y-4">
            <Label className="text-base text-primary">Top Section (How Prices Are Lower)</Label>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input value={data.heroTitle} onChange={(e) => setData({ ...data, heroTitle: e.target.value })} placeholder="Title" />
              <Input value={data.heroSubtitle} onChange={(e) => setData({ ...data, heroSubtitle: e.target.value })} placeholder="Subtitle (Badge)" />
            </div>
            <Textarea value={data.heroDesc} onChange={(e) => setData({ ...data, heroDesc: e.target.value })} placeholder="Hero Description" rows={2} />
            <Textarea value={data.mainDesc1} onChange={(e) => setData({ ...data, mainDesc1: e.target.value })} placeholder="Paragraph 1" rows={3} />
            <Textarea value={data.mainDesc2} onChange={(e) => setData({ ...data, mainDesc2: e.target.value })} placeholder="Paragraph 2" rows={3} />
            
            <Label className="text-sm font-semibold mt-4 block">Points (3 cards)</Label>
            <div className="grid sm:grid-cols-3 gap-4">
              {data.points.map((p: { title: string; desc: string }, i: number) => (
                <div key={i} className="space-y-2 border p-3 rounded">
                  <Input value={p.title} onChange={(e) => {
                    const newPoints = [...data.points];
                    newPoints[i].title = e.target.value;
                    setData({ ...data, points: newPoints });
                  }} placeholder="Title" />
                  <Textarea value={p.desc} onChange={(e) => {
                    const newPoints = [...data.points];
                    newPoints[i].desc = e.target.value;
                    setData({ ...data, points: newPoints });
                  }} placeholder="Description" rows={3} />
                </div>
              ))}
            </div>
          </div>

          <div className="border p-4 rounded-lg bg-background space-y-4">
            <Label className="text-base text-primary">Bottom Section (How Activation Works)</Label>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input value={data.activationHeroTitle} onChange={(e) => setData({ ...data, activationHeroTitle: e.target.value })} placeholder="Title" />
              <Input value={data.activationHeroSubtitle} onChange={(e) => setData({ ...data, activationHeroSubtitle: e.target.value })} placeholder="Subtitle (Badge)" />
            </div>
            <Textarea value={data.activationHeroDesc} onChange={(e) => setData({ ...data, activationHeroDesc: e.target.value })} placeholder="Hero Description" rows={2} />
            
            <Label className="text-sm font-semibold mt-4 block">Steps</Label>
            <div className="space-y-3">
              {data.steps.map((s: { title: string; desc: string }, i: number) => (
                <div key={i} className="space-y-2 border p-3 rounded">
                  <Input value={s.title} onChange={(e) => {
                    const newSteps = [...data.steps];
                    newSteps[i].title = e.target.value;
                    setData({ ...data, steps: newSteps });
                  }} placeholder="Step Title" />
                  <Textarea value={s.desc} onChange={(e) => {
                    const newSteps = [...data.steps];
                    newSteps[i].desc = e.target.value;
                    setData({ ...data, steps: newSteps });
                  }} placeholder="Step Description" rows={3} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}

export function CommunityForm({ config }: { config: IMarketingConfig }) {
  return (
    <BaseMarketingForm config={config} tabKey="community" title="WhatsApp Community" description="Manage the WhatsApp Community card settings.">
      {(data, setData) => (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Badge Text</Label>
              <Input value={data.badgeText} onChange={(e) => setData({ ...data, badgeText: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Invite Link</Label>
              <Input value={data.inviteLink} onChange={(e) => setData({ ...data, inviteLink: e.target.value })} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={data.title} onChange={(e) => setData({ ...data, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Title Highlight (Text to highlight in gradient)</Label>
              <Input value={data.titleHighlight} onChange={(e) => setData({ ...data, titleHighlight: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} rows={3} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input value={data.buttonText} onChange={(e) => setData({ ...data, buttonText: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Footnote Text</Label>
              <Input value={data.footnote} onChange={(e) => setData({ ...data, footnote: e.target.value })} />
            </div>
          </div>
        </div>
      )}
    </BaseMarketingForm>
  );
}
