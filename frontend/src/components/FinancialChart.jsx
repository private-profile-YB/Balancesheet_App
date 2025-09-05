import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CalendarIcon, TrendingUp } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

const FinancialChart = ({ data, dateRange, onDateRangeChange }) => {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [tempDateRange, setTempDateRange] = useState(dateRange);

  const formatChartData = (data) => {
    return data.map(item => ({
      ...item,
      month: format(new Date(item.date + '-01'), 'MMM yyyy'),
      netProfit: item.income - item.expenses
    }));
  };

  const chartData = formatChartData(data);

  const handleDateRangePreset = (preset) => {
    const now = new Date();
    let newRange = { ...dateRange };
    
    switch (preset) {
      case '3months':
        newRange = {
          startDate: startOfMonth(subMonths(now, 2)),
          endDate: endOfMonth(now)
        };
        break;
      case '6months':
        newRange = {
          startDate: startOfMonth(subMonths(now, 5)),
          endDate: endOfMonth(now)
        };
        break;
      case '12months':
        newRange = {
          startDate: startOfMonth(subMonths(now, 11)),
          endDate: endOfMonth(now)
        };
        break;
      case 'alltime':
        newRange = {
          startDate: new Date(2020, 0, 1),
          endDate: endOfMonth(now)
        };
        break;
      default:
        break;
    }
    
    onDateRangeChange(newRange);
  };

  const applyCustomDateRange = () => {
    onDateRangeChange(tempDateRange);
    setCalendarOpen(false);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-300 rounded-lg p-3 shadow-lg">
          <p className="text-gray-700 font-medium">{label}</p>
          <p className="text-emerald-600">
            Income: ${payload[0]?.value?.toLocaleString() || 0}
          </p>
          <p className="text-red-500">
            Expenses: ${payload[1]?.value?.toLocaleString() || 0}
          </p>
          <p className={`font-bold ${payload[2]?.value >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            Net: ${payload[2]?.value?.toLocaleString() || 0}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="bg-white border-gray-200 shadow-sm">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-xl text-gray-900">Financial Trends</CardTitle>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('3months')}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              3M
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('6months')}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              6M
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('12months')}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              1Y
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('alltime')}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              All
            </Button>
            
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  Custom
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-4 bg-white border-gray-300" align="end">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Start Date</label>
                    <Calendar
                      mode="single"
                      selected={tempDateRange.startDate}
                      onSelect={(date) => setTempDateRange(prev => ({ ...prev, startDate: date }))}
                      className="rounded-md border border-gray-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">End Date</label>
                    <Calendar
                      mode="single"
                      selected={tempDateRange.endDate}
                      onSelect={(date) => setTempDateRange(prev => ({ ...prev, endDate: date }))}
                      className="rounded-md border border-gray-300"
                    />
                  </div>
                  <Button 
                    onClick={applyCustomDateRange}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Apply Range
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        
        <p className="text-gray-500 text-sm">
          {format(dateRange.startDate, 'MMM dd, yyyy')} - {format(dateRange.endDate, 'MMM dd, yyyy')}
        </p>
      </CardHeader>
      
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
              />
              <YAxis 
                stroke="#6b7280"
                fontSize={12}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="income" 
                stroke="#059669" 
                strokeWidth={3}
                name="Income"
                dot={{ fill: '#059669', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#059669', strokeWidth: 2 }}
              />
              <Line 
                type="monotone" 
                dataKey="expenses" 
                stroke="#dc2626" 
                strokeWidth={3}
                name="Expenses"
                dot={{ fill: '#dc2626', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#dc2626', strokeWidth: 2 }}
              />
              <Line 
                type="monotone" 
                dataKey="netProfit" 
                stroke="#2563eb" 
                strokeWidth={3}
                name="Net Profit"
                dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default FinancialChart;