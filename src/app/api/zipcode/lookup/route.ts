import { NextRequest, NextResponse } from 'next/server';


export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const zipcode = searchParams.get('zipcode');

    if (!zipcode) {
      return NextResponse.json({ error: 'Zipcode is required' }, { status: 400 });
    }

    const zipcodeRegex = /^\d{5}(-\d{4})?$/;
    if (!zipcodeRegex.test(zipcode)) {
      return NextResponse.json({ error: 'Invalid zipcode format' }, { status: 400 });
    }

    const fiveDigitZip = zipcode.split('-')[0];

    console.log(`Looking up zipcode: ${fiveDigitZip}`);

    const apiUrl = `https://api.zippopotam.us/us/${fiveDigitZip}`;
    
    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          return NextResponse.json({ 
            error: 'Zipcode not found',
            zipcode: fiveDigitZip
          }, { status: 404 });
        }
        throw new Error(`API returned ${response.status}`);
      }

      const data = await response.json();

      if (data.places && data.places.length > 0) {
        const place = data.places[0]; // Use first result
        
        return NextResponse.json({
          success: true,
          zipcode: data['post code'],
          city: place['place name'],
          state: place['state'],
          stateAbbreviation: place['state abbreviation'],
          country: data.country || 'USA',
          places: data.places.map((p: any) => ({
            city: p['place name'],
            state: p['state'],
            stateAbbreviation: p['state abbreviation']
          }))
        });
      }

      return NextResponse.json({ 
        error: 'No location data found',
        zipcode: fiveDigitZip
      }, { status: 404 });

    } catch (apiError) {
      console.error('Zipcode API error:', apiError);
      return NextResponse.json({ 
        error: 'Failed to lookup zipcode',
        details: apiError instanceof Error ? apiError.message : 'Unknown error'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Zipcode lookup error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

