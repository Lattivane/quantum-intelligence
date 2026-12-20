"""Read one downloaded record without network access."""
import json
import re
from pathlib import Path


def profile(ticker, directory='api/gri/v1'):
    key = ticker.strip().upper()
    if not re.fullmatch('[A-Z0-9-]+', key):
        raise ValueError('Invalid ticker')
    data = json.loads((Path(directory)/(key.lower()+'.json')).read_text(encoding='utf8'))
    if data['schema'] != 1 or data['ticker'] != key or not data['timeline']:
        raise ValueError('Unexpected profile')
    return data


def changes(record):
    rows = record['timeline']
    return [b for a,b in zip(rows, rows[1:])
            if (a['tracked'],a['stage']) != (b['tracked'],b['stage'])]
