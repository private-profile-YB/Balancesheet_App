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
        // For all time, we'll use a very early date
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
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
          <p className="text-gray-300 font-medium">{label}</p>
          <p className="text-emerald-400">
            Income: ${payload[0]?.value?.toLocaleString() || 0}
          </p>
          <p className="text-red-400">
            Expenses: ${payload[1]?.value?.toLocaleString() || 0}
          </p>
          <p className={`font-bold ${payload[2]?.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            Net: ${payload[2]?.value?.toLocaleString() || 0}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            <CardTitle className="text-xl text-white">Financial Trends</CardTitle>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('3months')}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              3M
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('6months')}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              6M
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('12months')}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              1Y
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDateRangePreset('alltime')}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              All
            </Button>
            
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-700">
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  Custom
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-4 bg-gray-800 border-gray-600" align="end">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">Start Date</label>
                    <Calendar
                      mode="single"
                      selected={tempDateRange.startDate}
                      onSelect={(date) => setTempDateRange(prev => ({ ...prev, startDate: date }))}
                      className="rounded-md border border-gray-600"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-300 mb-2 block">End Date</label>
                    <Calendar
                      mode="single"
                      selected={tempDateRange.endDate}
                      onSelect={(date) => setTempDateRange(prev => ({ ...prev, endDate: date }))}
                      className="rounded-md border border-gray-600"
                    />
                  </div>
                  <Button 
                    onClick={applyCustomDateRange}
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                  >
                    Apply Range
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        
        <p className="text-gray-400 text-sm">
          {format(dateRange.startDate, 'MMM dd, yyyy')} - {format(dateRange.endDate, 'MMM dd, yyyy')}
        </p>
      </CardHeader>
      
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="month" 
                stroke="#9CA3AF"
                fontSize={12}
              />
              <YAxis 
                stroke="#9CA3AF"
                fontSize={12}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="income" 
                stroke="#10B981" 
                strokeWidth={3}
                name="Income"
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2 }}
              />
              <Line 
                type="monotone" 
                dataKey="expenses" 
                stroke="#EF4444" 
                strokeWidth={3}
                name="Expenses"
                dot={{ fill: '#EF4444', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#EF4444', strokeWidth: 2 }}
              />
              <Line 
                type="monotone" 
                dataKey="netProfit" 
                stroke="#3B82F6" 
                strokeWidth={3}
                name="Net Profit"
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default FinancialChart;