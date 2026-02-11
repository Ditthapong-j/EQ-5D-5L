"use client"

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Save, FileBarChart, Trash2, Heart, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { saveToGoogleSheets } from "@/app/actions/google-sheets";
import { 
  EQ5DDimensions, 
  EQ5DRecord, 
  ThaiOptions, 
  calculateUtilityScore, 
  getScoreColor, 
  generateCSV 
} from "@/lib/eq5d-utils";

export default function EQ5DCalculator() {
  const { toast } = useToast();
  const [patientName, setPatientName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [dimensions, setDimensions] = useState<EQ5DDimensions>({
    mobility: 1,
    selfCare: 1,
    usualActivities: 1,
    painDiscomfort: 1,
    anxietyDepression: 1,
  });
  const [history, setHistory] = useState<EQ5DRecord[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("eq5d_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const handleDimensionChange = (dim: keyof EQ5DDimensions, value: string) => {
    setDimensions(prev => ({
      ...prev,
      [dim]: parseInt(value)
    }));
  };

  const healthCode = `${dimensions.mobility}${dimensions.selfCare}${dimensions.usualActivities}${dimensions.painDiscomfort}${dimensions.anxietyDepression}`;
  const currentScore = calculateUtilityScore(dimensions);

  const handleSave = async () => {
    if (!patientName.trim()) {
      toast({
        variant: "destructive",
        title: "กรุณากรอกข้อมูล",
        description: "กรุณากรอกชื่อผู้ป่วยก่อนบันทึก",
      });
      return;
    }

    setIsSaving(true);

    const newRecord: EQ5DRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('th-TH'),
      patientName,
      code: healthCode,
      score: currentScore,
      ...dimensions
    };

    try {
      console.log('Triggering save operation...');
      const result = await saveToGoogleSheets(newRecord);
      
      if (result.success) {
        const newHistory = [newRecord, ...history];
        setHistory(newHistory);
        localStorage.setItem("eq5d_history", JSON.stringify(newHistory));

        toast({
          title: "บันทึกสำเร็จ",
          description: "ข้อมูลถูกบันทึกลง Google Sheets และประวัติส่วนตัวแล้ว",
        });

        setPatientName("");
        setDimensions({
          mobility: 1,
          selfCare: 1,
          usualActivities: 1,
          painDiscomfort: 1,
          anxietyDepression: 1,
        });
      } else {
        console.error('Save failed:', result.message);
        toast({
          variant: "destructive",
          title: "บันทึกล้มเหลว",
          description: result.message || "เกิดข้อผิดพลาดในการติดต่อ Google Sheets",
        });
      }
    } catch (err: any) {
      console.error('Component Error:', err);
      toast({
        variant: "destructive",
        title: "เกิดข้อผิดพลาด",
        description: err.message || "ไม่สามารถเชื่อมต่อระบบได้",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    if (history.length === 0) {
      toast({
        variant: "destructive",
        title: "ไม่พบข้อมูล",
        description: "ไม่มีข้อมูลที่จะส่งออก",
      });
      return;
    }
    generateCSV(history);
  };

  const handleClear = () => {
    if (confirm("ต้องการลบประวัติทั้งหมดในเครื่องนี้หรือไม่?")) {
      setHistory([]);
      localStorage.removeItem("eq5d_history");
      toast({
        title: "ลบประวัติสำเร็จ",
        description: "ประวัติในเครื่องถูกล้างแล้ว",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8 pb-12">
      <header className="text-center space-y-2 py-6">
        <h1 className="text-4xl font-bold tracking-tight text-secondary flex items-center justify-center gap-2">
          <Heart className="text-primary fill-primary" />
          EQ5D Pal
        </h1>
        <p className="text-muted-foreground">แบบประเมินสุขภาพ EQ-5D-5L อย่างง่าย</p>
      </header>

      <Card className="shadow-lg border-primary/20 overflow-hidden">
        <CardHeader className="bg-primary/10">
          <CardTitle className="text-xl flex items-center gap-2">
            ข้อมูลเบื้องต้น
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patient-name">ชื่อผู้ป่วย / HN</Label>
            <Input 
              id="patient-name" 
              placeholder="กรอกชื่อหรือหมายเลขโรงพยาบาล" 
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              disabled={isSaving}
              className="bg-accent/30 border-primary/20 focus:ring-primary"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">ระดับสุขภาพ 5 มิติ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <DimensionSelect 
              icon="🚶" 
              label="การเคลื่อนไหว (Mobility)" 
              value={dimensions.mobility.toString()}
              disabled={isSaving}
              onChange={(val) => handleDimensionChange('mobility', val)}
            />
            <DimensionSelect 
              icon="🛁" 
              label="การดูแลตนเอง (Self-care)" 
              value={dimensions.selfCare.toString()}
              disabled={isSaving}
              onChange={(val) => handleDimensionChange('selfCare', val)}
            />
            <DimensionSelect 
              icon="🧹" 
              label="กิจกรรมที่ทำเป็นประจำ (Usual Activities)" 
              value={dimensions.usualActivities.toString()}
              disabled={isSaving}
              onChange={(val) => handleDimensionChange('usualActivities', val)}
            />
            <DimensionSelect 
              icon="🤕" 
              label="ความเจ็บปวด/ไม่สบายตัว (Pain/Discomfort)" 
              value={dimensions.painDiscomfort.toString()}
              disabled={isSaving}
              onChange={(val) => handleDimensionChange('painDiscomfort', val)}
            />
            <DimensionSelect 
              icon="🧠" 
              label="ความวิตกกังวล/ซึมเศร้า (Anxiety/Depression)" 
              value={dimensions.anxietyDepression.toString()}
              disabled={isSaving}
              onChange={(val) => handleDimensionChange('anxietyDepression', val)}
            />
          </CardContent>
        </Card>

        <Card className="shadow-md flex flex-col justify-center items-center text-center p-8 bg-gradient-to-br from-white to-primary/5">
          <div className="space-y-6 w-full">
            <div className="space-y-1">
              <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Health State Code</p>
              <p className="text-5xl font-mono font-bold text-secondary">{healthCode}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Utility Index Score</p>
              <p className={`text-6xl ${getScoreColor(currentScore)} transition-colors duration-300`}>
                {currentScore.toFixed(3)}
              </p>
            </div>
            <Button 
              size="lg" 
              className="w-full h-14 text-lg font-semibold gap-2 shadow-lg hover:scale-[1.02] transition-transform" 
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
              {isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
            </Button>
            {isSaving && (
              <p className="text-xs text-muted-foreground animate-pulse">
                กำลังส่งข้อมูลไปยัง Google Sheets...
              </p>
            )}
          </div>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/20">
          <CardTitle className="text-xl">ประวัติการประเมิน (Local History)</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2" onClick={handleExport}>
              <FileBarChart className="w-4 h-4" /> ส่งออก CSV
            </Button>
            <Button variant="destructive" size="sm" className="gap-2" onClick={handleClear}>
              <Trash2 className="w-4 h-4" /> ล้างทั้งหมด
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[180px]">วันเวลา</TableHead>
                  <TableHead>ผู้ป่วย</TableHead>
                  <TableHead className="text-center">Code</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      ไม่มีข้อมูลประวัติ
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="text-xs text-muted-foreground">{record.timestamp}</TableCell>
                      <TableCell className="font-medium">{record.patientName}</TableCell>
                      <TableCell className="text-center font-mono">{record.code}</TableCell>
                      <TableCell className={`text-right ${getScoreColor(record.score)}`}>
                        {record.score.toFixed(3)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

function DimensionSelect({ icon, label, value, onChange, disabled }: { icon: string, label: string, value: string, onChange: (v: string) => void, disabled?: boolean }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <Label className="text-sm font-medium">{label}</Label>
      </div>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className="w-full bg-accent/20 border-primary/10">
          <SelectValue placeholder="เลือก..." />
        </SelectTrigger>
        <SelectContent>
          {ThaiOptions.map(opt => (
            <SelectItem key={opt.value} value={opt.value.toString()}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
