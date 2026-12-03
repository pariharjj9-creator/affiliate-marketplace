'use client';

import { useState, useEffect } from 'react';
import { Save, RotateCcw, Palette } from 'lucide-react';

interface ThemeRecord {
  id: string;
  isActive?: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  cardBackground: string;
  textColor: string;
  headingColor: string;
  headerBackground: string;
  footerBackground: string;
  headingFont: string;
  bodyFont: string;
  sectionSpacing: number;
  containerWidth: number;
  buttonRadius: number;
  cardRadius: number;
  cardShadow: string;
  mobileColumns: number;
  tabletColumns: number;
  desktopColumns: number;
  imageAspectRatio: string;
  enableAnimations: boolean;
}

export default function ThemeCustomizerPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [themeData, setThemeData] = useState<Omit<ThemeRecord, 'id' | 'isActive'>>({
    primaryColor: '#252525',
    secondaryColor: '#E9DED2',
    accentColor: '#C5A88D',
    backgroundColor: '#FAF8F5',
    cardBackground: '#FFFFFF',
    textColor: '#252525',
    headingColor: '#252525',
    headerBackground: '#FFFFFF',
    footerBackground: '#252525',
    headingFont: 'Playfair Display',
    bodyFont: 'Inter',
    sectionSpacing: 80,
    containerWidth: 1200,
    buttonRadius: 8,
    cardRadius: 12,
    cardShadow: '0 2px 8px rgba(0,0,0,0.08)',
    mobileColumns: 2,
    tabletColumns: 3,
    desktopColumns: 4,
    imageAspectRatio: '1:1',
    enableAnimations: true,
  });

  useEffect(() => {
    fetchThemes();
  }, []);

  async function fetchThemes() {
    try {
      const response = await fetch('/api/admin/design/themes');
      const data: ThemeRecord[] = await response.json();
      const activeTheme = data.find((t) => t.isActive);
      if (activeTheme) {
        setThemeData({
          primaryColor: activeTheme.primaryColor,
          secondaryColor: activeTheme.secondaryColor,
          accentColor: activeTheme.accentColor,
          backgroundColor: activeTheme.backgroundColor,
          cardBackground: activeTheme.cardBackground,
          textColor: activeTheme.textColor,
          headingColor: activeTheme.headingColor,
          headerBackground: activeTheme.headerBackground,
          footerBackground: activeTheme.footerBackground,
          headingFont: activeTheme.headingFont,
          bodyFont: activeTheme.bodyFont,
          sectionSpacing: activeTheme.sectionSpacing,
          containerWidth: activeTheme.containerWidth,
          buttonRadius: activeTheme.buttonRadius,
          cardRadius: activeTheme.cardRadius,
          cardShadow: activeTheme.cardShadow,
          mobileColumns: activeTheme.mobileColumns,
          tabletColumns: activeTheme.tabletColumns,
          desktopColumns: activeTheme.desktopColumns,
          imageAspectRatio: activeTheme.imageAspectRatio,
          enableAnimations: activeTheme.enableAnimations,
        });
      }
    } catch (error) {
      console.error('Failed to fetch themes:', error);
    } finally {
      setLoading(false);
    }

  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/admin/design/themes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...themeData,
          name: 'Custom Theme',
          isActive: true,
        }),
      });

      if (response.ok) {
        alert('Theme saved successfully!');
        fetchThemes();
      } else {
        alert('Failed to save theme');
      }
    } catch (error) {
      console.error('Failed to save theme:', error);
      alert('Failed to save theme');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setThemeData({
      primaryColor: '#252525',
      secondaryColor: '#E9DED2',
      accentColor: '#C5A88D',
      backgroundColor: '#FAF8F5',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#252525',
      headerBackground: '#FFFFFF',
      footerBackground: '#252525',
      headingFont: 'Playfair Display',
      bodyFont: 'Inter',
      sectionSpacing: 80,
      containerWidth: 1200,
      buttonRadius: 8,
      cardRadius: 12,
      cardShadow: '0 2px 8px rgba(0,0,0,0.08)',
      mobileColumns: 2,
      tabletColumns: 3,
      desktopColumns: 4,
      imageAspectRatio: '1:1',
      enableAnimations: true,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#252525]"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Theme Customizer</h1>
        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-[#252525] text-white px-4 py-2 rounded-lg hover:bg-[#1C1C1C] disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Theme'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Color Settings
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeData.primaryColor}
                  onChange={(e) => setThemeData({ ...themeData, primaryColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={themeData.primaryColor}
                  onChange={(e) => setThemeData({ ...themeData, primaryColor: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Secondary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeData.secondaryColor}
                  onChange={(e) => setThemeData({ ...themeData, secondaryColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={themeData.secondaryColor}
                  onChange={(e) => setThemeData({ ...themeData, secondaryColor: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeData.accentColor}
                  onChange={(e) => setThemeData({ ...themeData, accentColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={themeData.accentColor}
                  onChange={(e) => setThemeData({ ...themeData, accentColor: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Background Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeData.backgroundColor}
                  onChange={(e) => setThemeData({ ...themeData, backgroundColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={themeData.backgroundColor}
                  onChange={(e) => setThemeData({ ...themeData, backgroundColor: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeData.textColor}
                  onChange={(e) => setThemeData({ ...themeData, textColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={themeData.textColor}
                  onChange={(e) => setThemeData({ ...themeData, textColor: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Heading Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeData.headingColor}
                  onChange={(e) => setThemeData({ ...themeData, headingColor: e.target.value })}
                  className="w-12 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={themeData.headingColor}
                  onChange={(e) => setThemeData({ ...themeData, headingColor: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
          </div>

          <h3 className="text-lg font-semibold pt-4">Typography</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Heading Font</label>
              <select
                value={themeData.headingFont}
                onChange={(e) => setThemeData({ ...themeData, headingFont: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="Playfair Display">Playfair Display</option>
                <option value="Inter">Inter</option>
                <option value="Georgia">Georgia</option>
                <option value="Arial">Arial</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Body Font</label>
              <select
                value={themeData.bodyFont}
                onChange={(e) => setThemeData({ ...themeData, bodyFont: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="Inter">Inter</option>
                <option value="Playfair Display">Playfair Display</option>
                <option value="Georgia">Georgia</option>
                <option value="Arial">Arial</option>
              </select>
            </div>
          </div>

          <h3 className="text-lg font-semibold pt-4">Layout</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Section Spacing (px)</label>
              <input
                type="number"
                value={themeData.sectionSpacing}
                onChange={(e) => setThemeData({ ...themeData, sectionSpacing: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Container Width (px)</label>
              <input
                type="number"
                value={themeData.containerWidth}
                onChange={(e) => setThemeData({ ...themeData, containerWidth: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Button Radius (px)</label>
              <input
                type="number"
                value={themeData.buttonRadius}
                onChange={(e) => setThemeData({ ...themeData, buttonRadius: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Card Radius (px)</label>
              <input
                type="number"
                value={themeData.cardRadius}
                onChange={(e) => setThemeData({ ...themeData, cardRadius: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={themeData.enableAnimations}
                onChange={(e) => setThemeData({ ...themeData, enableAnimations: e.target.checked })}
                className="w-4 h-4 text-[#252525] rounded"
              />
              <span className="text-sm font-medium text-gray-700">Enable Animations</span>
            </label>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Live Preview</h3>
          <div
            className="p-6 rounded-lg border-2 border-dashed border-gray-300"
            style={{
              backgroundColor: themeData.backgroundColor,
              color: themeData.textColor,
              fontFamily: themeData.bodyFont,
            }}
          >
            <h2
              className="text-2xl font-bold mb-4"
              style={{
                color: themeData.headingColor,
                fontFamily: themeData.headingFont,
              }}
            >
              Sample Heading
            </h2>
            <p className="mb-4">This is a preview of your theme settings.</p>
            <button
              className="px-4 py-2 text-white rounded-lg"
              style={{
                backgroundColor: themeData.primaryColor,
                borderRadius: `${themeData.buttonRadius}px`,
              }}
            >
              Primary Button
            </button>
            <button
              className="px-4 py-2 rounded-lg ml-2"
              style={{
                backgroundColor: themeData.accentColor,
                borderRadius: `${themeData.buttonRadius}px`,
              }}
            >
              Accent Button
            </button>
            <div
              className="mt-4 p-4 rounded-lg"
              style={{
                backgroundColor: themeData.cardBackground,
                borderRadius: `${themeData.cardRadius}px`,
                boxShadow: themeData.cardShadow,
              }}
            >
              <p>Card Preview</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
